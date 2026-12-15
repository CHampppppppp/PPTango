# PPTango · Slides that follow your lead

[中文](README.md) · [Skill](pptango/SKILL.md) · [Slidev example](pptango/assets/workspace-demo/)

PPTango is a Codex skill for building Chinese-language presentations in Slidev. It pairs each visual change with a line in the speaker notes. You decide when to advance with a click or a keystroke.

![The speaker points out a duplicate order. Both rows light up before the corrected total is revealed.](docs/pptango.gif)

The preview shows five of the eight steps in the included example. The captions summarize the speaker notes. The presenter can pause on the duplicate rows, jump to the result, or go back to answer a question.

## Try it in Codex

With Git and Node.js installed, run this command from your project directory.

```sh
npx skills add CHampppppppp/PPTango --skill pptango -a codex -p
```

Alternatively, copy [`pptango/`](pptango/) into `.agents/skills/` in your project. Start a new Codex session and try this prompt.

```text
Use $pptango to make a five-minute talk in Chinese for students learning SQL.
Why did sales come out 80 yuan too high? Show me the outline first.
Let the audience guess, highlight the duplicated order on click, then reveal
the corrected total. Write the cue for each click in the speaker notes.
```

Review the outline, rehearse in the browser, and edit the Slidev source. Image generation, browser checks, and PowerPoint export depend on tools in your environment.

## Choose a format

- **Slidev** keeps live animations, navigation, interactive elements, and presenter notes.
- **Image-based PPTX** preserves the appearance of each step. Text within the slide image stays flattened.
- **Editable PPTX** recreates text, shapes, and tables as native objects where possible. Illustrations can remain images.

Both PowerPoint options include notes and use one slide per meaningful state. The example has an initial view and seven clicks, producing eight slides. Continuous motion and interactive controls stay in Slidev. The skill guides Codex through [export](pptango/references/editable-export.md) and [verification](pptango/references/quality.md) in your project.

## License

Code and documentation are available under the [MIT License](LICENSE). The five original presentation screenshots are excluded. See the [screenshot notice](pptango/assets/reference/NOTICE.md).
