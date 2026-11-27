# Chero Store Brand Specification

The implementation preserves the live Chero Store visual language and uses real assets downloaded from `https://chero-store.vercel.app` plus the supplied repository assets.

| Role                | Canonical file                                                   | Source                                                  | Notes                                                                                                                                      |
| ------------------- | ---------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Primary Chero mark  | `public/brand/chero-logo.png`                                    | Live site `/assets/chero-mark-transparent-DH4T3lG7.png` | Real transparent navy/gold brand mark used in navigation and favicon contexts.                                                             |
| Hero poster         | `src/assets/hero-poster.jpg`                                     | Live site `/assets/hero-poster-CKMkStBA.jpg`            | Real 1280×720 first-paint hero still.                                                                                                      |
| Founder/About image | `public/images/uu3.jpg`                                          | Live site `/images/uu3.jpg`                             | Real founder portrait used by the existing About/Made By page.                                                                             |
| Product photography | `public/products/ai-01.jpg` … `ai-20.jpg`                        | Live site `/products/ai-01.jpg` … `/products/ai-20.jpg` | Real site product assets; the live catalog references 40 products, with the first 20 image assets available in the repository/live origin. |
| Hero intro video    | `public/videos/intro-480.mp4`, `public/videos/intro-720.mp4`     | Supplied GitHub repository                              | Existing responsive encodes, both under the specification’s 1 MB target.                                                                   |
| Hero idle video     | `public/videos/idle480-fwd.mp4`, `public/videos/idle720-fwd.mp4` | Supplied GitHub repository                              | Existing responsive encodes, both under the specification’s 1 MB target.                                                                   |

The supplied archive’s `uu.png` is not used as a substitute because the live site and repository provide the real About portrait at `public/images/uu3.jpg`.
