package api

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"regexp"
	"strings"
	"unicode/utf8"
)

// The case document the page shares, mirrored from core/src/share.ts
// (toShared, checkShared): the policies as typed, and the page's loads with
// every URL cut to its scheme, host and first path segment. The server
// refuses any load URL that still carries more, so a client that skipped the
// cut cannot store page paths or query strings here.

const (
	maxTitle = 120
	// maxText is SHARE_LIMIT in core/src/share.ts, counted the same way.
	maxText = 60_000
)

// fullURL matches what trimUrls keeps of a URL; anything left after the match
// other than whitespace, a note or the end of the line was not cut.
var fullURL = regexp.MustCompile(`(?i)\b(?:https?|wss?)://[^/\s#?]+(?:/[^/\s#?]*)?`)

type Case struct {
	V         int    `json:"v"`
	Title     string `json:"title"`
	Policy    string `json:"policy"`
	Resources string `json:"resources"`
}

var errBadCase = errors.New("bad case")

func bad(format string, a ...any) error {
	return fmt.Errorf("%w: %s", errBadCase, fmt.Sprintf(format, a...))
}

// length counts UTF-16 code units, as JavaScript's String.length does, so the
// limits here match the page's.
func length(s string) int {
	n := 0
	for _, r := range s {
		if r > 0xffff {
			n += 2
		} else {
			n++
		}
	}
	return n
}

// clean allows tabs and, when multiline, line breaks; no other control characters.
func clean(s string, multiline bool) bool {
	if !utf8.ValidString(s) {
		return false
	}
	for _, r := range s {
		if r == '\t' || (multiline && (r == '\n' || r == '\r')) {
			continue
		}
		if r < 0x20 || r == 0x7f {
			return false
		}
	}
	return true
}

// decodeCase parses and checks a request body, returning the canonical
// encoding to store.
func decodeCase(body []byte) ([]byte, error) {
	dec := json.NewDecoder(bytes.NewReader(body))
	dec.DisallowUnknownFields()
	var c Case
	if err := dec.Decode(&c); err != nil {
		return nil, bad("not a Nonce case")
	}
	if dec.More() {
		return nil, bad("trailing data after the case")
	}
	if err := c.check(); err != nil {
		return nil, err
	}
	return json.Marshal(c)
}

func (c *Case) check() error {
	if c.V != 1 {
		return bad("unknown case version")
	}
	if !clean(c.Title, false) || length(c.Title) > maxTitle {
		return bad("the title is too long or has control characters")
	}
	if !clean(c.Policy, true) || !clean(c.Resources, true) {
		return bad("the case has control characters")
	}
	if strings.TrimSpace(c.Policy) == "" {
		return bad("there is no policy")
	}
	if length(c.Policy)+length(c.Resources) > maxText {
		return bad("the case is too long")
	}
	for i, line := range strings.Split(c.Resources, "\n") {
		for _, m := range fullURL.FindAllStringIndex(line, -1) {
			if rest := line[m[1]:]; rest != "" && !strings.ContainsAny(rest[:1], " \t\r#") {
				return bad("line %d of the loads keeps a full URL; links keep only the host and first path segment", i+1)
			}
		}
	}
	return nil
}
