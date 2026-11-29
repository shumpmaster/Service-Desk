# HomeHeader

Home's title on a glass band of its own, so it no longer looks like the cards below it. The owner's words (decisions/questions/P-005-design-round-8.md): answer 18, "I like option a here, but I want a better visual segregation of the title. Effectively some accenting or something that is reserved for the title and just condenses when scrolled as shown"; answer 19, "On the titles could we combine A, b and c somehow, my current concern is how the title looks identical to the cards". It combines the accents A, B and C of docs/design/mockups/options-r8-title/.

- **Not a card** (A's glass): a band the full width of the screen, from the top of the screen to a hairline under the title, with no rounded sides and no shadow; the capsule (search, bell, More) sits in it.
- **The glow** (B): the ground's blue and lavender gathered behind the band, under the glass.
- **The label and the mark** (C): the live line as a small-caps label above a heavier title (34, weight 800), and a short blue-to-lavender mark under it.
- **Condensing**: over the first 64 points of scroll the title lifts and fades, the band and glow fade, and the slim bar takes over with a faint blue-to-lavender tint and the mark beside its small title. Reduced motion: it snaps. Reduced transparency or more contrast: a solid band with its hairline, no glow, no tint.
- **The cards below** keep their own shape: white, rounded, with a soft lift the band does not have.
- Words: the label 5.8:1 or better, the title 13:1 or better, at their most tinted points (build-v40/README.md).
- **v41 (round 8, answer 20: "Why so much empty space here?"):** the title block rises into the slim bar's slot: the live label rides on the capsule's row, centred on it, the title directly under it, the mark under the title, the band 14 below the mark; the header ends at 129 instead of 177 at 393. The slot catches no taps but the capsule's until the bar takes over, at 52 of the 64 points (32 with reduced motion, where it snaps), so the large and the small title never both vanish.
- **v42 (round 8, answer 25: "empty space is definitely not gone", with a screenshot from the Claude app):** the top inset is counted once and capped at 100 (safe-top); the page had an 18-point margin from a class clash and 4 more above the band. The band is thinner glass (14% to 30% white), the glow behind it as before.
- **v55 (round 9, answer 20, “Go with all of your recommendations”):** the capsule's bell is labelled for what it now means, "New since you last looked: 8" (TopCapsule), and opens BellSheet; More opens MoreSheet.
