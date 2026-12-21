# Known issues and limits

- **Data lifetime.** All visitors begin with the same generated demo persona. New stories, replies and comments disappear on reload. They cannot be shared between people or devices.
- **Storage.** Browser restrictions may prevent draft recovery and preference persistence. A saved draft is plain text. Reset removes the app's own keys. Search terms can remain in browser history.
- **Safety.** Reporting is a simulation. Warnings hide content visually while the fictional text remains in the bundle. No moderator, real notification delivery or crisis service is connected.
- **Navigation.** In-app links use a navigation guard. Direct edits to the hash can bypass the router's blocker and produce a warning. Browser unload prompts depend on browser policy. Use normal navigation and opt into draft storage only for fictional text.
- **Connectivity.** The offline banner follows the browser's network signal. Uncached lazy routes require connectivity in the hosted build. There is no service worker, offline queue or synchronization.
- **Testing.** Chromium was exercised at five CSS widths. Physical devices, Safari, Firefox, native share targets, VoiceOver and TalkBack were not tested. Automated accessibility scans cannot certify conformance.
- **Language.** Interface strings switch immediately. Posts keep their original wording.
- **Scale.** Six stories render at a time from a full snapshot. Some generated replies recur across discussions. The target of roughly 1,000 monthly users has not been load-tested.
- **Hosting.** Hash routes share one document. Live Pages performance and per-post social previews remain unverified. No public deployment was performed.

A standalone review build, when used, embeds assets and modules. Use a JavaScript-enabled browser. Local file sharing is disabled, and storage support varies by browser. The Pages build uses separate lazy chunks.
