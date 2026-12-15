# PPTango · Tell stories with the web, export to PowerPoint

[中文](README.md) · [Skill](pptango/SKILL.md) · [Slidev example](pptango/assets/workspace-demo/)

PPTango (PPT拍档) is a Codex skill for building presentations with CSS layouts, interactive Vue components, and Slidev’s native PPTX export. Each click pairs an animation with a line in your speaker notes.

## Animate the explanation

![The speaker points out a duplicate order. Both rows light up before the corrected total is revealed.](docs/pptango.gif)

The preview shows five of the eight steps in the included example. The captions summarize the speaker notes. The presenter can pause on the duplicate rows, jump to the result, or go back to answer a question.

## Visual storytelling with auto-image-gen

PPTango plans illustrations around your script, uses the image generation tool available in your environment, and layers the artwork into the scene. The front end controls when each layer appears. Keep labels and data separate so you can change the numbers without regenerating the art. [See the workflow](pptango/references/images.md).

![A paper model illustrates how data moves through training and evaluation. The scores are illustrative.](pptango/assets/reference/process.png)

*Reference slide from an earlier talk. The scores are for illustration only.*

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

Both PowerPoint options include notes and use one slide per meaningful state. The example has an initial view and seven clicks, producing eight slides. Continuous motion and interactive controls stay in Slidev.

In a Slidev project with both export formats and the [Playwright dependency](https://sli.dev/guide/exporting) installed, choose the command for your preferred format.

```sh
npx slidev export slides.md --format pptx --with-clicks --wait 500 --output show.pptx
npx slidev export slides.md --format pptx-editable --with-clicks --wait 500 --output edit.pptx
```

We tested the example with Slidev 53.2.1. Both modes produced eight slides. The image export had eight distinct frames, and the editable export contained native text on every slide. Slidev repeated the source slide’s complete notes for each step. Split the notes at the click markers if you want one cue per exported slide.

Review the log for elements that fell back to images. The skill covers [editable export](pptango/references/editable-export.md) and [verification](pptango/references/quality.md) in your project.

## License

Code and documentation are available under the [MIT License](LICENSE). The five original presentation screenshots are excluded. See the [screenshot notice](pptango/assets/reference/NOTICE.md).
