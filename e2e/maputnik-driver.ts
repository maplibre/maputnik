import { PlaywrightHelper } from "./playwright-helper";
import { ModalDriver } from "./modal-driver";
import emptyStyle from "../src/config/empty-style.json" with { type: "json" };

const baseUrl = "http://localhost:8888/";
const isMac = process.platform === "darwin";

/**
 * The maputnik-specific driver. It builds on the generic {@link PlaywrightHelper}
 * — spreading its `given`/`when`/`get` primitives and adding domain concepts
 * (loading a style, the add-layer modal, the JSON editor, …). All Playwright
 * access goes through the helper; the driver never touches `page` directly.
 */
export class MaputnikDriver {
  private readonly helper = new PlaywrightHelper();
  private readonly modalDriver = new ModalDriver();

  then = this.helper.then;

  /** Reads the maputnik style currently persisted in localStorage. */
  private async readStoredStyle(): Promise<any> {
    const styleId = await this.helper.get.localStorageItem("maputnik:latest_style");
    const styleItem = await this.helper.get.localStorageItem(`maputnik:style:${styleId}`);
    if (!styleItem) throw new Error("Could not get styleItem from localStorage");
    return JSON.parse(styleItem);
  }

  public given = {
    ...this.helper.given,

    setupMockBackedResponses: async () => {
      const styleFixtures = [
        "sprite-style.json",
        "sprite-alternate-style.json",
        "sprite-namespaced-style.json",
        "sprite-empty-style.json",
        "example-style.json",
        "example-layer-style.json",
        "geojson-style.json",
        "raster-style.json",
        "geojson-raster-style.json",
        "rectangles-style.json",
        "example-style-with-fonts.json",
        "example-style-with-fonts-without-extension.json",
        "example-style-with-zoom-7-and-center-0-51.json",
        "example-style-with-zoom-5-and-center-50-50.json",
        "access-token-style.json",
        "grouped-layers-style.json",
        "example-style-with-mbgljs-renderer.json",
      ];
      for (const fixture of styleFixtures) {
        await this.helper.given.interceptAndMockResponse({
          method: "GET",
          url: baseUrl + fixture,
          response: { fixture },
          alias: fixture === "example-style.json" ? "example-style.json" : undefined,
        });
      }
      for (const atlas of ["sprite-atlas", "sprite-alternate"]) {
        await this.helper.given.interceptAndMockResponse({ method: "GET", url: new RegExp(`/${atlas}\\.json(?:\\?|$)`), response: { fixture: `${atlas}.json` } });
        await this.helper.given.interceptAndMockResponse({ method: "GET", url: new RegExp(`/${atlas}\\.png(?:\\?|$)`), response: { fixture: "sprite-atlas.png" } });
      }
      await this.helper.given.interceptAndMockResponse({ url: /\/sprite-atlas@2x\.json\?key=test$/, response: { fixture: "sprite-atlas@2x.json" } });
      await this.helper.given.interceptAndMockResponse({ url: /\/sprite-atlas@2x\.png\?key=test$/, response: { fixture: "sprite-atlas@2x.png" } });
      await this.helper.given.interceptAndMockResponse({ url: /\/sprite-alternate@2x\.json$/, response: null });
      await this.helper.given.interceptAndMockResponse({ method: "GET", url: /example\.local\//, response: [] });
      await this.helper.given.interceptAndMockResponse({ method: "GET", url: /example\.com\//, response: [] });
      await this.helper.given.interceptAndMockResponse({
        method: "GET",
        url: "https://www.glyph-server.com/*",
        response: ["Font 1", "Font 2", "Font 3"],
      });
      await this.helper.given.interceptAndMockResponse({
        method: "GET",
        url: "https://glyphs-without-extension.test/catalog",
        response: { tiles: {}, fonts: { "Noto Sans Regular": {}, "Noto Sans Bold": {} } },
      });
      await this.helper.given.interceptAndMockResponse({
        method: "GET",
        url: /cdn\.jsdelivr\.net\/.*\/empty-style\.json$/,
        response: emptyStyle,
      });
    },
  };

  public when = {
    ...this.helper.when,

    modal: this.modalDriver.when,

    showLanguageSelector: async () => {
      if (!(await this.helper.get.elementByTestId("maputnik-lang-select").isVisible())) {
        await this.helper.when.click("nav:menu");
      }
    },

    openSpritePicker: async (layerId = "symbols", fieldName = "icon-image") => {
      await this.helper.when.click(`layer-list-item:${layerId}`);
      await this.helper.when.scrollIntoView(`spec-field:${fieldName}`);
      await this.helper.get.elementByTestId(`spec-field:${fieldName}`).locator("input").fill("");
    },

    scrollSpritePickerToBottom: (fieldName = "icon-image") => this.helper.when.scrollIntoView(`spec-field:${fieldName}`, "end"),

    searchSprites: (text: string, fieldName = "icon-image") => this.helper.get.elementByTestId(`spec-field-input:${fieldName}`).fill(text),

    chooseSprite: (id: string) => this.helper.when.click(`sprite-option:${id}`),

    chooseSpriteWithKeyboard: async (fieldName = "icon-image") => {
      const input = this.helper.get.elementByTestId(`spec-field-input:${fieldName}`);
      await input.press("ArrowDown");
      await input.press("Enter");
    },

    closeSpritePicker: (fieldName = "icon-image") => this.helper.get.elementByTestId(`spec-field-input:${fieldName}`).press("Escape"),

    openSpriteStyle: async (name: "sprite-alternate-style" | "sprite-empty-style") => {
      await this.helper.when.click("nav:open");
      const input = this.helper.get.elementByTestId("modal:open.url.input");
      await input.fill(baseUrl + name + ".json");
      await input.press("Enter");
    },

    /** Presses each key in turn on the layer options button, which holds focus while its menu is open. */
    pressOnLayerOptions: async (...keys: string[]) => {
      const button = this.helper.get.elementByTestId("skip-target-layer-editor");
      for (const key of keys) {
        await button.press(key);
      }
    },

    deleteLayer: async (id: string, control: "menu" | "trash" = "menu") => {
      if (control === "trash") {
        await this.helper.when.hover("layer-list-item:" + id);
        await this.helper.when.click("layer-list-item:" + id + ":delete");
        return;
      }

      await this.helper.when.click("layer-list-item:" + id);
      await this.helper.when.click("skip-target-layer-editor");
      await this.helper.when.click("menu-delete-layer");
    },

    setStyle: async (
      styleProperties:
        | "sprite"
        | "sprite_namespaced"
        | "geojson"
        | "raster"
        | "both"
        | "layer"
        | "rectangles"
        | "font"
        | "font_without_extension"
        | "zoom_7_center_0_51"
        | "access_tokens"
        | "grouped_layers"
        | "mbgljs_renderer"
        | "",
      zoom?: number
    ) => {
      const styleFileByKey: Record<string, string> = {
        sprite: "sprite-style.json",
        sprite_namespaced: "sprite-namespaced-style.json",
        geojson: "geojson-style.json",
        raster: "raster-style.json",
        both: "geojson-raster-style.json",
        layer: "example-layer-style.json",
        rectangles: "rectangles-style.json",
        font: "example-style-with-fonts.json",
        font_without_extension: "example-style-with-fonts-without-extension.json",
        zoom_7_center_0_51: "example-style-with-zoom-7-and-center-0-51.json",
        access_tokens: "access-token-style.json",
        grouped_layers: "grouped-layers-style.json",
        mbgljs_renderer: "example-style-with-mbgljs-renderer.json",
      };

      const url = new URL(baseUrl);
      if (styleProperties && styleFileByKey[styleProperties]) {
        url.searchParams.set("style", baseUrl + styleFileByKey[styleProperties]);
      }
      if (zoom) {
        url.hash = `${zoom}/41.3805/2.1635`;
      }

      await this.helper.when.visit(url.toString());

      const toolbarOpen = this.helper.get.elementByTestId("nav:open");
      await toolbarOpen.scrollIntoViewIfNeeded();
      await this.then(toolbarOpen).shouldBeVisible();
    },

    openASecondStyleWithDifferentZoomAndCenter: async () => {
      await this.helper.when.clickButtonByName("Open");
      const input = this.helper.get.elementByTestId("modal:open.url.input");
      await input.fill("http://localhost:8888/example-style-with-zoom-5-and-center-50-50.json");
      await input.press("Enter");
    },

    chooseExampleFile: async () => {
      await this.helper.when.openFileByFixture("example-style.json", "modal:open.dropzone");
      await this.helper.when.wait(200);
    },

    /** Picks the example style through the browser's native file chooser. */
    chooseExampleFileFromPicker: async () => {
      await this.helper.when.chooseFileFromPicker("example-style.json", "modal:open.dropzone");
      await this.helper.when.wait(200);
    },

    dropExampleFile: async () => {
      await this.helper.when.dropFileByFixture("example-style.json", "modal:open.dropzone");
      await this.helper.when.wait(200);
    },

    clickZoomIn: async () => {
      await this.helper.get.element(".maplibregl-ctrl-zoom-in").click();
    },

    closePopup: async () => {
      await this.helper.get.element(".maplibregl-popup-close-button").click();
    },

    collapseGroupInLayerEditor: async (index = 0) => {
      await this.helper.get.element(".maputnik-layer-editor-group__button").nth(index).click();
    },

    openTextFontList: async () => {
      await this.when.collapseGroupInLayerEditor();
      await this.when.collapseGroupInLayerEditor(1);
      await this.when.collapseGroupInLayerEditor(2);
      await this.helper.when.clickWithin("spec-field:text-font", ".maputnik-autocomplete input");
    },

    /** Expands/collapses a layer-editor group by its title, e.g. "Paint properties". */
    toggleGroupInLayerEditor: async (title: string) => {
      await this.helper.when.click("layer-editor-group:" + title);
    },

    /**
     * Picks a source for the selected layer from the source autocomplete.
     * The autocomplete is a controlled (downshift) input, so the value has to be
     * filled rather than typed key by key, then chosen from the filtered menu.
     */
    changeLayerSource: async (sourceId: string) => {
      const input = this.helper.get.elementByTestId("layer-editor.layer-source").locator("input");
      await input.fill(sourceId);
      await this.helper.get.element(".maputnik-autocomplete-menu-item").first().click();
    },

    appendTextInJsonEditor: async (text: string) => {
      await this.helper.get.element(".cm-line").first().click();
      // Move to the very start of the document so the inserted text breaks the
      // root JSON structure (CodeMirror auto-closes brackets otherwise).
      await this.helper.when.typeKeys("{home}");
      await this.helper.when.typeText(text);
    },

    setTextInJsonEditor: async (text: string, selector?: string) => {
      const scope = selector ? this.helper.get.elementByTestId(selector).locator(".cm-line") : this.helper.get.element(".cm-line");
      await scope.first().click();
      await this.helper.when.typeKeys("{selectall}");
      await this.helper.when.typeText(text);
    },

    setValueToPropertyArray: async (selector: string, value: string) => {
      const input = this.helper.get.elementByTestId(selector).locator(".maputnik-array-block-content input").last();
      await input.focus();
      await this.helper.when.typeKeys("{selectall}");
      await this.helper.when.typeText(value);
    },

    addValueToPropertyArray: async (selector: string, value: string) => {
      const block = this.helper.get.elementByTestId(selector);
      await block.locator(".maputnik-array-add-value").click();
      const input = block.locator(".maputnik-array-block-content input").last();
      await input.focus();
      await this.helper.when.typeKeys("{selectall}");
      await this.helper.when.typeText(value);
    },

    makeZoomFunction: async (fieldName: string) => {
      const container = this.helper.get.elementByTestId("spec-field-container:" + fieldName);
      await container.scrollIntoViewIfNeeded();
      await container.locator(".maputnik-make-zoom-function").last().click({ force: true });
    },

    makeDataFunction: async (fieldName: string) => {
      const container = this.helper.get.elementByTestId("spec-field-container:" + fieldName);
      await container.scrollIntoViewIfNeeded();
      await container.locator(".maputnik-make-data-function").click({ force: true });
    },

    addFunctionStop: async (fieldName: string) => {
      const container = this.helper.get.elementByTestId("spec-field-container:" + fieldName);
      await container.locator(".maputnik-add-stop").first().click({ force: true });
    },

    deleteFunctionStop: async (fieldName: string) => {
      const container = this.helper.get.elementByTestId("spec-field-container:" + fieldName);
      await container.locator(".maputnik-delete-stop").first().click({ force: true });
    },

    /** Turns the property into a raw style expression. */
    makeExpression: async (fieldName: string) => {
      const container = this.helper.get.elementByTestId("spec-field-container:" + fieldName);
      await container.scrollIntoViewIfNeeded();
      // In the plain spec field the expression button shares the zoom-function
      // class and comes first; inside a function editor it has its own test id.
      const inFunctionEditor = container.locator("[data-wd-key='convert-to-expression']");
      const button =
        (await inFunctionEditor.count()) > 0
          ? inFunctionEditor
          : container.locator(".maputnik-make-zoom-function").first();
      await button.click({ force: true });
    },

    /** Reverts an expression back to a plain value. */
    undoExpression: async (fieldName: string) => {
      const container = this.helper.get.elementByTestId("spec-field-container:" + fieldName);
      await container.locator("[data-wd-key='undo-expression']").click({ force: true });
    },

    /** Removes an expression, restoring the property's spec default. */
    deleteExpression: async (fieldName: string) => {
      const container = this.helper.get.elementByTestId("spec-field-container:" + fieldName);
      await container.locator("[data-wd-key='delete-expression']").click({ force: true });
    },

    /** Picks the function scale (categorical/interval/exponential/identity/interpolate). */
    selectFunctionType: async (fieldName: string, type: string) => {
      const container = this.helper.get.elementByTestId("spec-field-container:" + fieldName);
      await container.locator("[data-wd-key='function-type'] select").selectOption(type);
    },

    /** Sets the "Base" input of a zoom/data function. */
    setFunctionBase: async (fieldName: string, value: string) => {
      const container = this.helper.get.elementByTestId("spec-field-container:" + fieldName);
      await container.locator("[data-wd-key='function-base'] input").fill(value);
    },

    /**
     * Sets the data property a data function keys off of. This is an InputString,
     * which only commits its value on blur, so typing alone is not enough.
     */
    setFunctionProperty: async (fieldName: string, value: string) => {
      const container = this.helper.get.elementByTestId("spec-field-container:" + fieldName);
      const input = container.locator("[data-wd-key='function-property'] input");
      await input.fill(value);
      await input.blur();
    },

    /** Sets the fallback value used when a feature has no matching stop. */
    setFunctionDefault: async (fieldName: string, value: string) => {
      const container = this.helper.get.elementByTestId("spec-field-container:" + fieldName);
      await container.locator("[data-wd-key='function-default'] input").fill(value);
    },

    /** Edits one cell of a function's stop table ("Zoom", "Input value" or "Output value"). */
    setFunctionStopValue: async (fieldName: string, column: string, index: number, value: string) => {
      const container = this.helper.get.elementByTestId("spec-field-container:" + fieldName);
      await container.locator(`[aria-label="${column}"]`).nth(index).fill(value);
    },

    addFilter: async () => {
      const button = this.helper.get.elementByTestId("layer-filter-button");
      await button.scrollIntoViewIfNeeded();
      await button.click({ force: true });
    },

    selectFilterOperator: async (value: string) => {
      await this.helper.get.element(".maputnik-filter-editor-operator select").first().selectOption(value);
    },

    /** Chooses how the filter items combine: all / none / any. */
    selectFilterCombiningOperator: async (value: string) => {
      await this.helper.when.selectWithin("filter-combining-operator", value);
    },

    deleteFilterItem: async (index = 0) => {
      await this.helper.get
        .element(".maputnik-filter-editor-block-action .maputnik-icon-button")
        .nth(index)
        .click();
    },

    /** Converts the simple filter editor into a raw expression editor. */
    convertFilterToExpression: async () => {
      await this.helper.when.click("filter-convert-to-expression");
    },

    /**
     * Deletes the filter expression, restoring the simple filter editor.
     * The filter group precedes the paint group, so its button comes first.
     */
    deleteFilterExpression: async () => {
      await this.helper.get.element("[data-wd-key='delete-expression']").first().click();
    },

    setColorValue: async (fieldName: string, value: string) => {
      const input = this.helper.get.elementByTestId("spec-field:" + fieldName).locator(".maputnik-color");
      await input.fill(value);
    },

    openColorPicker: async (fieldName: string) => {
      await this.helper.get.elementByTestId("spec-field:" + fieldName).locator(".maputnik-color").click();
    },

    /** Types into one of the open color picker's channel fields, such as "r" or "a". */
    setColorPickerChannel: async (channel: string, value: string) => {
      await this.helper.get.element(".chrome-picker").getByLabel(channel, { exact: true }).fill(value);
    },

    clickColorSwatch: async (fieldName: string) => {
      await this.helper.get.elementByTestId("spec-field:" + fieldName).locator(".maputnik-color-swatch").click();
    },

    openColorPickerAtBottom: async (fieldName: string) => {
      const input = this.helper.get.elementByTestId("spec-field:" + fieldName).locator(".maputnik-color");
      await input.evaluate(element => element.scrollIntoView({ block: "end" }));
      await input.click();
    },

    /** Sets a plain string spec field (e.g. a pattern), which has no dedicated input test id. */
    setStringValue: async (fieldName: string, value: string) => {
      const input = this.helper.get.elementByTestId("spec-field:" + fieldName).locator("input.maputnik-string");
      await input.fill(value);
      await input.blur();
    },

    /**
     * Appends text to the end of the JSON editor line holding `lineText`.
     * CodeMirror types over its own auto-inserted closing quotes/brackets, so a
     * well-formed fragment stays well-formed.
     */
    appendToJsonEditorLine: async (lineText: string, text: string) => {
      await this.helper.when.clickByText(lineText);
      await this.helper.when.typeKeys("{end}");
      await this.helper.when.typeText(text);
    },

    waitForExampleFileResponse: () => this.helper.when.waitForResponse("example-style.json"),

    /** Fill localStorage until we get a QuotaExceededError. */
    fillLocalStorage: () => this.helper.when.fillLocalStorageUntilQuota("maputnik:fill-"),
  };

  public get = {
    ...this.helper.get,

    isMac: () => isMac,

    spriteOptions: () => this.helper.get.element(".maputnik-sprite-option"),

    textFontOptions: () => this.helper.get.element(".maputnik-autocomplete-menu-item"),

    colorPicker: () => this.helper.get.element(".chrome-picker"),

    /** Which side of its input the open color picker sits next to: "left", "right", or "neither" when it isn't beside it. */
    colorPickerSide: (fieldName: string) => this.helper.query(async () => {
      const input = await this.helper.get.elementByTestId("spec-field:" + fieldName).locator(".maputnik-color").boundingBox();
      const picker = await this.helper.get.element(".chrome-picker").boundingBox();
      if (!input || !picker) throw new Error("The color picker is not open");
      const maxGap = 16;
      const gapOnLeft = input.x - (picker.x + picker.width);
      const gapOnRight = picker.x - (input.x + input.width);
      if (gapOnLeft >= 0 && gapOnLeft <= maxGap) return "left";
      if (gapOnRight >= 0 && gapOnRight <= maxGap) return "right";
      return "neither";
    }),

    /** Whether the open layer options menu lies fully within the layer editor's width. */
    layerOptionsMenuIsInsideLayerEditor: () => this.helper.query(async () => {
      const editor = await this.helper.get.element(".maputnik-layer-editor").boundingBox();
      const menu = await this.helper.get.element(".more-menu__menu").boundingBox();
      if (!editor || !menu) throw new Error("The layer options menu is not open");
      return menu.x >= editor.x && menu.x + menu.width <= editor.x + editor.width;
    }),

    /** The expression editor a spec field shows once its value is an expression. */
    expressionEditor: (fieldName: string) =>
      this.helper.get.elementByTestId("spec-field-container:" + fieldName).locator(".maputnik-expression-editor"),

    /** One control of a text-variable-anchor-offset row, e.g. `(2, "X offset")`. Rows count from 1. */
    variableAnchorOffsetControl: (row: number, control: "anchor" | "X offset" | "Y offset") =>
      this.helper.get.elementByTestId("spec-field:text-variable-anchor-offset").getByLabel(`row ${row} ${control}`),

    /** The longitude or latitude input of the Center field in the style settings modal. */
    styleCenterInput: (axis: "longitude" | "latitude") =>
      this.helper.get.elementByTestId("modal:settings").getByLabel("Center", { exact: true }).nth(axis === "longitude" ? 0 : 1),

    spritePixel: (id: string, x: number, y: number) => this.helper.get.canvasPixel(`sprite-preview:${id}`, x, y),

    canvas: () => this.helper.get.element("canvas"),

    searchControl: () => this.helper.get.element(".maplibregl-ctrl-geocoder"),

    skipTargetLayerList: () => this.helper.get.elementByTestId("skip-target-layer-list"),

    skipTargetLayerEditor: () => this.helper.get.elementByTestId("skip-target-layer-editor"),

    jsonEditorErrors: (selector: string) => this.helper.get.elementByTestId(selector).locator(".cm-lint-marker-error"),

    propertyArrayAddButton: (selector: string) => this.helper.get.elementByTestId(selector).locator(".maputnik-array-add-value"),

    styleFromLocalStorage: () => this.helper.query(() => this.readStoredStyle()),

    fixture: (name: string) => this.helper.readFixture(name),

    responseBody: (alias: string) => {
      // Our mocked style responses always return the matching fixture.
      const name = alias.endsWith(".json") ? alias : `${alias}.json`;
      return this.helper.readFixture(name);
    },

    exampleFileUrl: () => baseUrl + "example-style.json",
  };
}
