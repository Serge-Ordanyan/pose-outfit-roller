(function () {
  const state = {
    positions: [],
    clothes: [],
  };

  function setupSide(key, dropId, inputId, gridId, emptyId) {
    const drop = document.getElementById(dropId);
    const input = document.getElementById(inputId);
    const grid = document.getElementById(gridId);
    const empty = document.getElementById(emptyId);

    function addFiles(fileList) {
      const files = Array.from(fileList).filter((f) =>
        f.type.startsWith("image/"),
      );
      files.forEach((file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          state[key].push({
            id: Date.now() + Math.random(),
            src: e.target.result,
          });
          render();
        };
        reader.readAsDataURL(file);
      });
    }

    function render() {
      grid.innerHTML = "";
      state[key].forEach((item, idx) => {
        const div = document.createElement("div");
        div.className = "thumb";
        div.innerHTML = `
          <img src="${item.src}" alt="${key} ${idx + 1}">
          <div class="num">${idx + 1}</div>
          <button class="del" data-id="${item.id}" aria-label="Remove">×</button>
        `;
        grid.appendChild(div);
      });
      empty.style.display = state[key].length ? "none" : "block";
      updateButton();
    }

    grid.addEventListener("click", (e) => {
      if (e.target.classList.contains("del")) {
        const id = e.target.getAttribute("data-id");
        state[key] = state[key].filter((it) => String(it.id) !== id);
        render();
      }
    });

    input.addEventListener("change", (e) => addFiles(e.target.files));

    drop.addEventListener("dragover", (e) => {
      e.preventDefault();
      drop.classList.add("drag");
    });
    drop.addEventListener("dragleave", () => drop.classList.remove("drag"));
    drop.addEventListener("drop", (e) => {
      e.preventDefault();
      drop.classList.remove("drag");
      addFiles(e.dataTransfer.files);
    });

    return render;
  }

  const renderPositions = setupSide(
    "positions",
    "drop-positions",
    "input-positions",
    "grid-positions",
    "empty-positions",
  );
  const renderClothes = setupSide(
    "clothes",
    "drop-clothes",
    "input-clothes",
    "grid-clothes",
    "empty-clothes",
  );

  const rollBtn = document.getElementById("roll-btn");
  const countNote = document.getElementById("count-note");

  function updateButton() {
    const ok = state.positions.length > 0 && state.clothes.length > 0;
    rollBtn.disabled = !ok;
    if (ok) {
      countNote.textContent = `${state.positions.length} positions · ${state.clothes.length} clothes ready`;
    } else {
      countNote.textContent = "add images to both sides";
    }
  }
  window.updateButton = updateButton;

  const framePosition = document.getElementById("frame-position");
  const frameClothes = document.getElementById("frame-clothes");
  const numPosition = document.getElementById("num-position");
  const numClothes = document.getElementById("num-clothes");
  const cardPosition = document.getElementById("card-position");
  const cardClothes = document.getElementById("card-clothes");

  function setFrame(frameEl, item) {
    frameEl.innerHTML =
      item ? `<img src="${item.src}">` : '<div class="placeholder">—</div>';
  }

  rollBtn.addEventListener("click", () => {
    if (rollBtn.disabled) return;
    rollBtn.disabled = true;
    cardPosition.classList.add("rolling");
    cardClothes.classList.add("rolling");

    const posPicks = state.positions;
    const clothPicks = state.clothes;
    let ticks = 0;
    const maxTicks = 14;

    const interval = setInterval(() => {
      const p = posPicks[Math.floor(Math.random() * posPicks.length)];
      const c = clothPicks[Math.floor(Math.random() * clothPicks.length)];
      setFrame(framePosition, p);
      setFrame(frameClothes, c);
      numPosition.textContent = String(posPicks.indexOf(p) + 1).padStart(
        2,
        "0",
      );
      numClothes.textContent = String(clothPicks.indexOf(c) + 1).padStart(
        2,
        "0",
      );
      ticks++;
      if (ticks >= maxTicks) {
        clearInterval(interval);
        cardPosition.classList.remove("rolling");
        cardClothes.classList.remove("rolling");
        updateButton();
      }
    }, 70);
  });

  updateButton();
})();
