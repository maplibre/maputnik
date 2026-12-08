import React from "react";
import classnames from "classnames";
import {detect} from "detect-browser";

import {
  MdOpenInBrowser,
  MdSettings,
  MdLayers,
  MdHelpOutline,
  MdFindInPage,
  MdLanguage,
  MdSave,
  MdPublic,
  MdCode,
  MdTune,
  MdMenu,
} from "react-icons/md";
import pkgJson from "../../package.json";
//@ts-ignore
import maputnikLogo from "maputnik-design/logos/logo-color.svg?inline";
import { withTranslation, type WithTranslation } from "react-i18next";
import { supportedLanguages } from "../i18n";
import type { OnStyleChangedCallback } from "../libs/definitions";
import { calculateVisibleToolbarCount } from "../libs/toolbarLayout";

// This is required because of <https://stackoverflow.com/a/49846426>, there isn't another way to detect support that I'm aware of.
const browser = detect();
const colorAccessibilityFiltersEnabled = ["chrome", "firefox"].indexOf(browser!.name) > -1;

export type ModalTypes = "settings" | "sources" | "open" | "shortcuts" | "export" | "debug" | "globalState" | "codeEditor";

const OVERFLOW_MENU_BUTTON_WIDTH = 44;

type IconTextProps = {
  children?: React.ReactNode
};


class IconText extends React.Component<IconTextProps> {
  render() {
    return <span className="maputnik-icon-text">{this.props.children}</span>;
  }
}

type ToolbarLinkProps = {
  className?: string
  children?: React.ReactNode
  href?: string
  onClick?: () => void
  wdKey?: string
};

class ToolbarLink extends React.Component<ToolbarLinkProps> {
  render() {
    return <a
      className={classnames("maputnik-toolbar-link", this.props.className)}
      href={this.props.href}
      rel="noopener noreferrer"
      target="_blank"
      data-wd-key={this.props.wdKey ?? "toolbar:link"}
      onClick={this.props.onClick}
    >
      {this.props.children}
    </a>;
  }
}

type ToolbarSelectProps = {
  children?: React.ReactNode
  wdKey?: string
};

class ToolbarSelect extends React.Component<ToolbarSelectProps> {
  render() {
    return <div
      className='maputnik-toolbar-select'
      data-wd-key={this.props.wdKey}
    >
      {this.props.children}
    </div>;
  }
}

type ToolbarActionProps = {
  children?: React.ReactNode
  onClick?(...args: unknown[]): unknown
  wdKey?: string
};

class ToolbarAction extends React.Component<ToolbarActionProps> {
  render() {
    return <button
      className='maputnik-toolbar-action'
      data-wd-key={this.props.wdKey}
      onClick={this.props.onClick}
    >
      {this.props.children}
    </button>;
  }
}

export type MapState = "map" | "inspect" | "filter-achromatopsia" | "filter-deuteranopia" | "filter-protanopia" | "filter-tritanopia";

type AppToolbarInternalProps = {
  mapStyle: object
  inspectModeEnabled: boolean
  onStyleChanged: OnStyleChangedCallback
  // A new style has been uploaded
  onStyleOpen: OnStyleChangedCallback
  // A dict of source id's and the available source layers
  sources: object
  children?: React.ReactNode
  onToggleModal(modal: ModalTypes): void
  onSetMapState(mapState: MapState): unknown
  mapState?: MapState
  renderer?: string
} & WithTranslation;

type ToolbarItemSpec = {
  id: string
  render: (inMenu: boolean) => React.ReactNode
  renderMeasure: () => React.ReactNode
};

type AppToolbarState = {
  isOpen: {
    settings: boolean
    sources: boolean
    open: boolean
    add: boolean
    export: boolean
  }
  visibleCount: number
  menuOpen: boolean
};

const TOTAL_TOOLBAR_ITEMS = 10;

class AppToolbarInternal extends React.Component<AppToolbarInternalProps, AppToolbarState> {
  innerRef = React.createRef<HTMLDivElement>();
  logoRef = React.createRef<HTMLDivElement>();
  measureRef = React.createRef<HTMLDivElement>();
  menuContainerRef = React.createRef<HTMLDivElement>();
  resizeObserver?: ResizeObserver;

  state: AppToolbarState = {
    isOpen: {
      settings: false,
      sources: false,
      open: false,
      add: false,
      export: false,
    },
    visibleCount: TOTAL_TOOLBAR_ITEMS,
    menuOpen: false,
  };

  componentDidMount() {
    this.updateVisibleCount();
    if (typeof ResizeObserver !== "undefined" && this.innerRef.current) {
      this.resizeObserver = new ResizeObserver(() => this.updateVisibleCount());
      this.resizeObserver.observe(this.innerRef.current);
    }
    window.addEventListener("resize", this.updateVisibleCount);
    document.addEventListener("mousedown", this.handleDocumentMouseDown);
    document.addEventListener("keydown", this.handleDocumentKeyDown);
  }

  componentDidUpdate(prevProps: AppToolbarInternalProps) {
    if (
      prevProps.i18n.language !== this.props.i18n.language ||
      prevProps.mapState !== this.props.mapState
    ) {
      this.updateVisibleCount();
    }
  }

  componentWillUnmount() {
    this.resizeObserver?.disconnect();
    window.removeEventListener("resize", this.updateVisibleCount);
    document.removeEventListener("mousedown", this.handleDocumentMouseDown);
    document.removeEventListener("keydown", this.handleDocumentKeyDown);
  }

  updateVisibleCount = () => {
    const innerEl = this.innerRef.current;
    const logoEl = this.logoRef.current;
    const measureEl = this.measureRef.current;
    if (!innerEl || !logoEl || !measureEl) {
      return;
    }

    const availableWidth = innerEl.clientWidth - logoEl.getBoundingClientRect().width;
    const itemWidths = Array.from(measureEl.children).map((el) =>
      Math.ceil(el.getBoundingClientRect().width),
    );
    const nextVisibleCount = calculateVisibleToolbarCount(
      itemWidths,
      availableWidth,
      OVERFLOW_MENU_BUTTON_WIDTH,
    );

    if (nextVisibleCount !== this.state.visibleCount) {
      this.setState({
        visibleCount: nextVisibleCount,
        menuOpen: nextVisibleCount >= itemWidths.length ? false : this.state.menuOpen,
      });
    }
  };

  handleDocumentMouseDown = (e: MouseEvent) => {
    if (
      this.state.menuOpen &&
      this.menuContainerRef.current &&
      !this.menuContainerRef.current.contains(e.target as Node)
    ) {
      this.setState({ menuOpen: false });
    }
  };

  handleDocumentKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && this.state.menuOpen) {
      this.setState({ menuOpen: false });
    }
  };

  handleSelection(val: MapState) {
    this.props.onSetMapState(val);
  }

  handleLanguageChange(val: string) {
    this.props.i18n.changeLanguage(val);
  }

  handleModalAction = (modal: ModalTypes, closeMenu: boolean) => {
    if (closeMenu) {
      this.setState({ menuOpen: false });
    }
    this.props.onToggleModal(modal);
  };

  onSkip = (target: string) => {
    if (target === "map") {
      (document.querySelector(".maplibregl-canvas") as HTMLCanvasElement).focus();
    }
    else {
      const el = document.querySelector("#skip-target-"+target) as HTMLButtonElement;
      el.focus();
    }
  };

  render() {
    const t = this.props.t;
    const views = [
      {
        id: "map",
        group: "general",
        title: t("Map"),
      },
      {
        id: "inspect",
        group: "general",
        title: t("Inspect"),
        disabled: this.props.renderer === "ol",
      },
      {
        id: "filter-deuteranopia",
        group: "color-accessibility",
        title: t("Deuteranopia filter"),
        disabled: !colorAccessibilityFiltersEnabled,
      },
      {
        id: "filter-protanopia",
        group: "color-accessibility",
        title: t("Protanopia filter"),
        disabled: !colorAccessibilityFiltersEnabled,
      },
      {
        id: "filter-tritanopia",
        group: "color-accessibility",
        title: t("Tritanopia filter"),
        disabled: !colorAccessibilityFiltersEnabled,
      },
      {
        id: "filter-achromatopsia",
        group: "color-accessibility",
        title: t("Achromatopsia filter"),
        disabled: !colorAccessibilityFiltersEnabled,
      },
    ];

    const currentView = views.find((view) => {
      return view.id === this.props.mapState;
    });

    const renderViewSelect = (interactive: boolean) => (
      <div className="maputnik-toolbar-select" data-wd-key={interactive ? "nav:inspect" : undefined}>
        <MdFindInPage />
        <IconText>{t("View")}
          <select
            className="maputnik-select"
            data-wd-key={interactive ? "maputnik-select" : undefined}
            tabIndex={interactive ? undefined : -1}
            onChange={interactive ? (e) => this.handleSelection(e.target.value as MapState) : undefined}
            value={currentView?.id}
            disabled={!interactive}
          >
            {views.filter(v => v.group === "general").map((item) => {
              return (
                <option key={item.id} value={item.id} disabled={item.disabled} data-wd-key={interactive ? item.id : undefined}>
                  {item.title}
                </option>
              );
            })}
            <optgroup label={t("Color accessibility")}>
              {views.filter(v => v.group === "color-accessibility").map((item) => {
                return (
                  <option key={item.id} value={item.id} disabled={item.disabled}>
                    {item.title}
                  </option>
                );
              })}
            </optgroup>
          </select>
        </IconText>
      </div>
    );

    const renderLanguageSelect = (interactive: boolean) => (
      <div className="maputnik-toolbar-select" data-wd-key={interactive ? "nav:language" : undefined}>
        <MdLanguage />
        <IconText>Language
          <select
            className="maputnik-select"
            data-wd-key={interactive ? "maputnik-lang-select" : undefined}
            tabIndex={interactive ? undefined : -1}
            onChange={interactive ? (e) => this.handleLanguageChange(e.target.value) : undefined}
            value={this.props.i18n.language}
            disabled={!interactive}
          >
            {Object.entries(supportedLanguages).map(([code, name]) => {
              return (
                <option key={code} value={code}>
                  {name}
                </option>
              );
            })}
          </select>
        </IconText>
      </div>
    );

    // Ordered from highest to lowest priority: as more horizontal space becomes
    // available, items move out of the overflow menu into the top bar in this order.
    const toolbarItems: ToolbarItemSpec[] = [
      {
        id: "open",
        render: (inMenu) => (
          <ToolbarAction key="open" wdKey="nav:open" onClick={() => this.handleModalAction("open", inMenu)}>
            <MdOpenInBrowser />
            <IconText>{t("Open")}</IconText>
          </ToolbarAction>
        ),
        renderMeasure: () => (
          <span key="open" className="maputnik-toolbar-action">
            <MdOpenInBrowser />
            <IconText>{t("Open")}</IconText>
          </span>
        ),
      },
      {
        id: "export",
        render: (inMenu) => (
          <ToolbarAction key="export" wdKey="nav:export" onClick={() => this.handleModalAction("export", inMenu)}>
            <MdSave />
            <IconText>{t("Save")}</IconText>
          </ToolbarAction>
        ),
        renderMeasure: () => (
          <span key="export" className="maputnik-toolbar-action">
            <MdSave />
            <IconText>{t("Save")}</IconText>
          </span>
        ),
      },
      {
        id: "codeEditor",
        render: (inMenu) => (
          <ToolbarAction key="codeEditor" wdKey="nav:code-editor" onClick={() => this.handleModalAction("codeEditor", inMenu)}>
            <MdCode />
            <IconText>{t("Code Editor")}</IconText>
          </ToolbarAction>
        ),
        renderMeasure: () => (
          <span key="codeEditor" className="maputnik-toolbar-action">
            <MdCode />
            <IconText>{t("Code Editor")}</IconText>
          </span>
        ),
      },
      {
        id: "sources",
        render: (inMenu) => (
          <ToolbarAction key="sources" wdKey="nav:sources" onClick={() => this.handleModalAction("sources", inMenu)}>
            <MdLayers />
            <IconText>{t("Data Sources")}</IconText>
          </ToolbarAction>
        ),
        renderMeasure: () => (
          <span key="sources" className="maputnik-toolbar-action">
            <MdLayers />
            <IconText>{t("Data Sources")}</IconText>
          </span>
        ),
      },
      {
        id: "settings",
        render: (inMenu) => (
          <ToolbarAction key="settings" wdKey="nav:settings" onClick={() => this.handleModalAction("settings", inMenu)}>
            <MdSettings />
            <IconText>{t("Style Settings")}</IconText>
          </ToolbarAction>
        ),
        renderMeasure: () => (
          <span key="settings" className="maputnik-toolbar-action">
            <MdSettings />
            <IconText>{t("Style Settings")}</IconText>
          </span>
        ),
      },
      {
        id: "globalState",
        render: (inMenu) => (
          <ToolbarAction key="globalState" wdKey="nav:global-state" onClick={() => this.handleModalAction("globalState", inMenu)}>
            <MdPublic />
            <IconText>{t("Global State")}</IconText>
          </ToolbarAction>
        ),
        renderMeasure: () => (
          <span key="globalState" className="maputnik-toolbar-action">
            <MdPublic />
            <IconText>{t("Global State")}</IconText>
          </span>
        ),
      },
      {
        id: "view",
        render: () => (
          <ToolbarSelect key="view" wdKey="nav:inspect">
            <MdFindInPage />
            <IconText>{t("View")}
              <select
                className="maputnik-select"
                data-wd-key="maputnik-select"
                onChange={(e) => this.handleSelection(e.target.value as MapState)}
                value={currentView?.id}
              >
                {views.filter(v => v.group === "general").map((item) => {
                  return (
                    <option key={item.id} value={item.id} disabled={item.disabled} data-wd-key={item.id}>
                      {item.title}
                    </option>
                  );
                })}
                <optgroup label={t("Color accessibility")}>
                  {views.filter(v => v.group === "color-accessibility").map((item) => {
                    return (
                      <option key={item.id} value={item.id} disabled={item.disabled}>
                        {item.title}
                      </option>
                    );
                  })}
                </optgroup>
              </select>
            </IconText>
          </ToolbarSelect>
        ),
        renderMeasure: () => <React.Fragment key="view">{renderViewSelect(false)}</React.Fragment>,
      },
      {
        id: "language",
        render: () => (
          <ToolbarSelect key="language" wdKey="nav:language">
            <MdLanguage />
            <IconText>Language
              <select
                className="maputnik-select"
                data-wd-key="maputnik-lang-select"
                onChange={(e) => this.handleLanguageChange(e.target.value)}
                value={this.props.i18n.language}
              >
                {Object.entries(supportedLanguages).map(([code, name]) => {
                  return (
                    <option key={code} value={code}>
                      {name}
                    </option>
                  );
                })}
              </select>
            </IconText>
          </ToolbarSelect>
        ),
        renderMeasure: () => <React.Fragment key="language">{renderLanguageSelect(false)}</React.Fragment>,
      },
      {
        id: "maplibreSettings",
        render: (inMenu) => (
          <ToolbarAction key="maplibreSettings" wdKey="nav:maplibre-settings" onClick={() => this.handleModalAction("debug", inMenu)}>
            <MdTune />
            <IconText>{t("Maplibre Settings")}</IconText>
          </ToolbarAction>
        ),
        renderMeasure: () => (
          <span key="maplibreSettings" className="maputnik-toolbar-action">
            <MdTune />
            <IconText>{t("Maplibre Settings")}</IconText>
          </span>
        ),
      },
      {
        id: "help",
        render: (inMenu) => (
          <ToolbarLink
            key="help"
            href={"https://github.com/maplibre/maputnik/wiki"}
            onClick={inMenu ? () => this.setState({ menuOpen: false }) : undefined}
          >
            <MdHelpOutline />
            <IconText>{t("Help")}</IconText>
          </ToolbarLink>
        ),
        renderMeasure: () => (
          <span key="help" className="maputnik-toolbar-link">
            <MdHelpOutline />
            <IconText>{t("Help")}</IconText>
          </span>
        ),
      },
    ];

    const visibleItems = toolbarItems.slice(0, this.state.visibleCount);
    const overflowItems = toolbarItems.slice(this.state.visibleCount);

    return <nav className='maputnik-toolbar'>
      <div className="maputnik-toolbar__inner" ref={this.innerRef}>
        <div
          className="maputnik-toolbar-logo-container"
          ref={this.logoRef}
        >
          {/* Keyboard accessible quick links */}
          <button
            data-wd-key="root:skip:layer-list"
            className="maputnik-toolbar-skip"
            onClick={_e => this.onSkip("layer-list")}
          >
            {t("Layers list")}
          </button>
          <button
            data-wd-key="root:skip:layer-editor"
            className="maputnik-toolbar-skip"
            onClick={_e => this.onSkip("layer-editor")}
          >
            {t("Layer editor")}
          </button>
          <button
            data-wd-key="root:skip:map-view"
            className="maputnik-toolbar-skip"
            onClick={_e => this.onSkip("map")}
          >
            {t("Map view")}
          </button>
          <a
            className="maputnik-toolbar-logo"
            target="blank"
            rel="noreferrer noopener"
            href="https://github.com/maplibre/maputnik"
          >
            <img src={maputnikLogo} alt={t("Maputnik on GitHub")} />
            <h1>
              <span className="maputnik-toolbar-name">{pkgJson.name}</span>
              <span className="maputnik-toolbar-version">v{pkgJson.version}</span>
            </h1>
          </a>
        </div>
        {overflowItems.length > 0 && (
          <div className="maputnik-toolbar-menu-container" ref={this.menuContainerRef}>
            <button
              type="button"
              className="maputnik-toolbar-action maputnik-toolbar-menu-button"
              data-wd-key="nav:menu"
              aria-label={t("Menu")}
              aria-haspopup="menu"
              aria-expanded={this.state.menuOpen}
              onClick={() => this.setState((prev) => ({ menuOpen: !prev.menuOpen }))}
            >
              <MdMenu />
            </button>
            {this.state.menuOpen && (
              <div
                className="maputnik-toolbar-menu"
                role="menu"
                data-wd-key="nav:menu-dropdown"
              >
                {overflowItems.map((item) => item.render(true))}
              </div>
            )}
          </div>
        )}
        <div className="maputnik-toolbar__actions" role="navigation" aria-label="Toolbar">
          {visibleItems.map((item) => item.render(false))}
        </div>
        <div className="maputnik-toolbar__measure" aria-hidden="true" ref={this.measureRef}>
          {toolbarItems.map((item) => item.renderMeasure())}
        </div>
      </div>
    </nav>;
  }
}

export const AppToolbar = withTranslation()(AppToolbarInternal);
