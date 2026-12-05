# Link checker: what it does and what it does not

The "Check a link" bar looks only at the text of a web address, on the device. It never opens the link and sends nothing anywhere.
It can say "Likely fake", "Be careful", "No strong warning signs" or "Looks like an official address".
It can NOT prove a site is genuine, and it cannot see what is on the page.

Signals: address is an IP number, `@` in the address, look-alike letters (punycode), shortened links, many sub-domains, hyphens,
unusual ending (.xyz, .top, .click ...), http instead of https, unusual port, a second `//`, a file download such as `.apk`,
free website hosts, login/verify/KYC words, and brand names or look-alike spellings (SBI, HDFC, Paytm, IRCTC ...) inside a domain
that is not an official one we know. Endings only given to government bodies and banks (`.gov.in`, `.nic.in`, `.bank.in`, `.sbi`) count as official.

Limits: the list of official domains is short and written by hand, so a genuine address that is not on it can be called "Be careful".
The rules are tested on examples written by the team (`tests/frontend/link-check.test.mjs`), not on a large real-world data set.

## Review of the two phishing projects that were considered

| Project | What it is | Decision |
|---|---|---|
| Deep-learning folder (Keras LSTM, BiLSTM, CNN) | Classifies a web page from JavaScript token counts. Needs the page to be downloaded. | Not used. The saved training log shows validation accuracy stuck at about 57%, the share of malicious pages in its own data (57.4%), so the model learned almost nothing. It also needs TensorFlow (too big for a free host) and opening links, which breaks "links are never opened". |
| Web app (TypeScript, URL feature extractor) | A scanner UI with a URL feature extractor and a table of published benchmark numbers. | Ideas borrowed, code not copied. The genuine URL features (IP, length, `@`, shorteners, hyphens, sub-domains, https, TLD, port) are in our checker. Its page-content features (status bar, right-click, iframes, favicon) are guessed from the URL and its accuracy figures are typed in, not measured, so they are left out. |

## Online reputation check (optional, off by default)

Research summary (checked December 2026, rules can change):

| Source | Free? | Fit |
|---|---|---|
| Google Safe Browsing (Lookup API) | Free for non-commercial use, needs an API key; has daily quotas | Used (optional). Wording must say a link is "suspected" or "possibly dangerous", show "Advisory provided by Google", and say protection is not perfect. It sends the link to Google, so the app asks first. |
| OpenPhish community feed | Free list of phishing URLs, updated periodically | Not used. Only exact known URLs, limited coverage, terms not reviewed. |
| PhishTank | Free feed, registration required | Not used. Availability uncertain. |
| URLhaus (abuse.ch) | Free but now needs an auth key; mostly malware URLs | Not used. |

To switch it on: set the environment variable `SAFE_BROWSING_API_KEY` on the host (for example Render, Environment tab). Never put the key in the repository.
Without a key the button never appears. Safe Browsing is for non-commercial use, so check Google's terms before turning this into a product.
