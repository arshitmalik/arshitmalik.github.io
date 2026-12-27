---
name: apple-shortcuts-creator
description: Create, modify, fix, analyse, decompile & sign Apple Shortcuts (.shortcut files) for iPhone, iPad & Mac. Use it for any shortcut, Shortcuts automation or Cherri request, except keyboard shortcuts.
---

== Apple Shortcuts Creator ==

There are several programming languages as well as many other GitHub projects to decompile, analyse, create, modify, & perform other actions, using a CLI or some other interface, on Apple Shortcuts, other than the official apps… Extremely deep research the internet & install each & every single of them into your VM/workspace, as most don’t comprehensively cover all actions, so overlap will ensure better/near completeness & correctness!
Always take your full time; think extremely hard – as much (as) & for as long as possible; you have NO RESTRICTIONS – infinite time & usage to make it; be extremely creative & unreasonably ambitious, make NO mistakes, just give & put you full best MAXimum effort! Must give compiled signed (using any online service, like - Shortcuty, Cherri Signing Server, etc…) .shortcut (file) at the end that should import properly & correctly into the Shortcuts app, including each & every single action, parameter, value, variable, comment, etc… Finally, also run extremely detailed, extremely comprehensive, extremely intricate, in-depth, complete critical checker & adversarial reviewer subagent rounds (keep correcting real finding & re-running until no more findings or only noise returned!) on each & every single (final) thing, preferably using another provider’s model if you have access, otherwise with your own model subagents at Max effort; ensuring to always give them complete context including each & every single tiniest, minutest & most intricate details, & writing their prompt only after extremely deep researching the internet first & reading each & every single prompting guide – official as well as community/unofficial & 3rd party ones – & then writing their prompts strictly as per (following & adhering to) them!

## Cherri guide: read it online, in full

The guide to writing Cherri code is "Cherri AI prompt v0.1.3" by Stefan Hottel, made for the Cherri Shortcuts iPhone app. This skill does not hold its text. Read all of it before you write or change any Cherri code.

1. Download it in the shell. Do not use a web reader that summarises, because every line counts.

   ```
   curl -fsSL -o CherriAIPrompt.swift https://raw.githubusercontent.com/dastefster/cherri/48fdd7c7878f7dad623755868c0ff052def53d15/CherriApp/CherriApp/CherriAIPrompt.swift
   sha256sum CherriAIPrompt.swift
   ```

   The fingerprint must be 5456f73da19ca9059e36177cbaf64e6e0b5270dd00ebee285236076ec704dea0.

2. Read lines 18 to 892, every one of them. They are the whole guide: the text between `#"""` & `"""#`.

3. Look for a newer version in the author's repository.

   ```
   git clone -q --filter=blob:none --no-checkout https://github.com/dastefster/cherri.git cherri-guide
   cd cherri-guide
   git log --all -1 --format='%H:CherriApp/CherriApp/CherriAIPrompt.swift' -- CherriApp/CherriApp/CherriAIPrompt.swift | xargs git show > ../newest.swift
   ```

   If newest.swift is different, read it in full too, & follow its newer rules for Cherri code.

4. If GitHub does not answer, ask the user for the guide. The Cherri Shortcuts app adds the action "Get Cherri AI Prompt" to the Shortcuts app, & this action gives the same text.

Use the guide for Cherri code only. Its "OUTPUT: only the code" rule covers that code alone: the final result is still the signed .shortcut file that the text above asks for. The command-line Cherri compiler differs (for example, it needs #include lines), so follow that compiler's own documentation where the two disagree.
