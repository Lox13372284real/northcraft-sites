(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const palettes = {
    oak: {
      number: "01", name: "Rift oak", stone: "Honed Calacatta", metal: "Antique brass",
      description: "Straight-grained oak, softly veined stone and warm brass. A brighter palette for rooms with changing light."
    },
    walnut: {
      number: "02", name: "Smoked walnut", stone: "Sand travertine", metal: "Brushed bronze",
      description: "Deep walnut and golden travertine with a brushed bronze pull. A warmer composition for evening light."
    },
    olive: {
      number: "03", name: "Olive lacquer", stone: "Linen quartz", metal: "Satin champagne",
      description: "An olive cabinet front, a low-contrast stone and a soft champagne pull. Calm color without a heavy finish."
    }
  };
  const steps = [
    {key: "Room", title: "Which room are you planning?", options: ["Kitchen", "Closet or dressing room", "Both rooms"]},
    {key: "Priority", title: "What needs to change first?", options: ["More usable storage", "A better layout", "New cabinetry and finishes"]},
    {key: "Timeline", title: "When would you like to start?", options: ["Within 3 months", "3 to 6 months from now", "Still exploring"]}
  ];

  let current = 0;
  let finish = "oak";
  const answers = Array(steps.length).fill("");
  const choices = byId("choices");
  const planner = byId("planner");
  const summary = byId("summary");
  const forward = byId("continue");
  const back = byId("back");

  function details() {
    const selected = palettes[finish];
    return steps.map((item, i) => [item.key, answers[i]]).concat([
      ["Finishes", [selected.name, selected.stone, selected.metal].join(" / ")]
    ]);
  }

  function drawDetails() {
    choices.replaceChildren(...details().map(([key, value]) => {
      const field = document.createElement("div");
      const term = document.createElement("dt");
      const desc = document.createElement("dd");
      term.textContent = key;
      desc.textContent = value;
      field.append(term, desc);
      return field;
    }));
  }

  function selectMaterial(key) {
    if (!Object.hasOwn(palettes, key)) return;
    finish = key;
    const selected = palettes[key];
    byId("material").dataset.finish = key;
    byId("specimen").textContent = "SPECIMEN / " + selected.number;
    byId("sample-wood").textContent = selected.name;
    byId("sample-stone").textContent = selected.stone;
    byId("sample-metal").textContent = selected.metal;
    byId("finish-description").textContent = selected.description;
    byId("saved-finish").textContent = selected.name + " palette";
    document.querySelectorAll(".chip").forEach(chip => {
      chip.setAttribute("aria-pressed", String(chip.dataset.choice === key));
    });
    if (!summary.hidden) drawDetails();
  }

  function render(restoreFocus) {
    const step = steps[current];
    const question = byId("question");
    question.textContent = step.title;
    byId("step-label").textContent = "STEP 0" + (current + 1) + " / 0" + steps.length;
    byId("step-bar").style.width = (current + 1) / steps.length * 100 + "%";
    byId("options").replaceChildren(...step.options.map(title => {
      const label = document.createElement("label");
      label.className = "option";
      const choice = document.createElement("input");
      choice.type = "radio";
      choice.name = "scope-choice";
      choice.value = title;
      choice.checked = answers[current] === title;
      const text = document.createElement("span");
      text.textContent = title;
      choice.addEventListener("change", () => {
        answers[current] = choice.value;
        forward.disabled = false;
      });
      label.append(choice, text);
      return label;
    }));
    back.hidden = current === 0;
    forward.disabled = answers[current] === "";
    forward.firstChild.textContent = current === steps.length - 1 ? "Review my brief " : "Continue ";
    if (restoreFocus) question.focus();
  }

  document.querySelectorAll(".chip").forEach(chip => {
    chip.addEventListener("click", () => selectMaterial(chip.dataset.choice));
  });
  planner.addEventListener("submit", event => {
    event.preventDefault();
    if (!steps[current].options.includes(answers[current])) return;
    if (current < steps.length - 1) {
      current++;
      render(true);
    } else {
      drawDetails();
      planner.hidden = true;
      summary.hidden = false;
      byId("summary-title").focus();
    }
  });
  back.addEventListener("click", () => {
    if (current > 0) {
      current--;
      render(true);
    }
  });
  byId("restart").addEventListener("click", () => {
    answers.fill("");
    current = 0;
    byId("download-status").textContent = "";
    summary.hidden = true;
    planner.hidden = false;
    render(true);
  });
  byId("download").addEventListener("click", () => {
    const content = [
      "ALDER & STONE | ROOM BRIEF",
      "",
      ...details().map(([key, value]) => key + ": " + value),
      "",
      "Prepared in a Northcraft Sites concept. This is not a quote or reservation.",
      "Nothing has been sent."
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([content], {type: "text/plain;charset=utf-8"}));
    const link = document.createElement("a");
    link.href = url;
    link.download = "alder-and-stone-room-brief.txt";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    byId("download-status").textContent = "Your brief is ready to save.";
  });

  if (location.pathname.includes("/alder-contingency/")) {
    byId("demo-home").setAttribute("href", "../../../../dist/index.html");
  }
  render(false);
})();
