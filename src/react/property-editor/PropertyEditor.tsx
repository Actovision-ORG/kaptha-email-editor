import React from "react";
import { useEmailEditor } from "../context";
import { ImageUploadModal } from "../modals";
import { Copy, Trash2, Upload, X } from "lucide-react";
import { EmailComponent, ColumnsComponent, getSocialLinks } from "../../core";
import { RichTextEditor } from "./RichTextEditor";
import { ColorField } from "./ColorField";

export const PropertyEditor: React.FC = () => {
  const {
    components,
    updateComponent,
    removeComponent,
    selectedComponent,
    setSelectedComponent,
    cloneComponent,
  } = useEmailEditor();

  // Recursively search for component in nested structures
  const findComponentById = React.useCallback(
    (comps: EmailComponent[], id: string): EmailComponent | null => {
      for (const comp of comps) {
        if (comp.id === id) {
          return comp;
        }
        // Search in columns
        if (comp.type === "columns") {
          const colComp = comp as EmailComponent & {
            column1?: EmailComponent[];
            column2?: EmailComponent[];
            column3?: EmailComponent[];
            column4?: EmailComponent[];
          };
          for (let i = 1; i <= 4; i++) {
            const colKey = `column${i}` as
              | "column1"
              | "column2"
              | "column3"
              | "column4";
            const column = colComp[colKey];
            if (column) {
              const found = findComponentById(column, id);
              if (found) return found;
            }
          }
        }
        // Search in children (sections, etc.)
        if (Array.isArray(comp.children)) {
          const found = findComponentById(comp.children, id);
          if (found) return found;
        }
      }
      return null;
    },
    [],
  );

  const component = findComponentById(components, selectedComponent || "");
  const [showImageUpload, setShowImageUpload] = React.useState(false);

  if (!component) return null;
  const localProps = component.props || {};

  const handlePropChange = (
    key: string,
    value: string | number | boolean | Record<string, unknown> | unknown[],
  ) => {
    if (key === "__bulk__" && typeof value === "object") {
      updateComponent(component.id, { props: { ...localProps, ...value } });
      return;
    }
    updateComponent(component.id, { props: { ...localProps, [key]: value } });
  };

  const handleDelete = () => {
    removeComponent(component.id);
  };

  const renderInputs = () => {
    const inputs: React.ReactNode[] = [];
    switch (component.type) {
      case "text":
        inputs.push(
          <div key="text" className="eb-field">
            <label className="eb-label">Text</label>
            <RichTextEditor
              key={component.id}
              value={localProps.text || ""}
              onChange={(html) => handlePropChange("text", html)}
            />
          </div>,
          <div key="fontSize" className="eb-field">
            <label className="eb-label">Font Size</label>
            <input
              type="text"
              className="eb-input"
              value={localProps.fontSize || ""}
              onChange={(e) => handlePropChange("fontSize", e.target.value)}
              placeholder="16px"
            />
          </div>,
          <div key="fontFamily" className="eb-field">
            <label className="eb-label">Font Family</label>
            <select
              className="eb-input"
              value={localProps.fontFamily || ""}
              onChange={(e) => handlePropChange("fontFamily", e.target.value)}
            >
              <option value="">(Use Design System)</option>
              <option value="Arial, sans-serif">Arial</option>
              <option value="Helvetica, sans-serif">Helvetica</option>
              <option value="Verdana, sans-serif">Verdana</option>
              <option value="Tahoma, sans-serif">Tahoma</option>
              <option value="'Trebuchet MS', sans-serif">Trebuchet MS</option>
              <option value="'Times New Roman', serif">Times New Roman</option>
              <option value="Georgia, serif">Georgia</option>
              <option value="'Courier New', monospace">Courier New</option>
            </select>
          </div>,
          <div key="fontWeight" className="eb-field">
            <label className="eb-label">Font Weight</label>
            <select
              className="eb-input"
              value={localProps.fontWeight || ""}
              onChange={(e) => handlePropChange("fontWeight", e.target.value)}
            >
              <option value="">(Use Design System)</option>
              <option value="300">Light (300)</option>
              <option value="400">Normal (400)</option>
              <option value="500">Medium (500)</option>
              <option value="600">Semibold (600)</option>
              <option value="700">Bold (700)</option>
            </select>
          </div>,
          <div key="color" className="eb-field">
            <label className="eb-label">Color</label>
            <input
              type="color"
              className="eb-input eb-input--color"
              value={localProps.color || localProps.textColor || "#000000"}
              onChange={(e) =>
                handlePropChange("__bulk__", {
                  color: e.target.value,
                  textColor: e.target.value,
                })
              }
            />
          </div>,
          <ColorField
            key="backgroundColor"
            label="Background Color"
            value={localProps.backgroundColor}
            swatch="#ffffff"
            onChange={(v) => handlePropChange("backgroundColor", v)}
          />,
          <div key="lineHeight" className="eb-field">
            <label className="eb-label">Line Height</label>
            <input
              type="text"
              className="eb-input"
              value={localProps.lineHeight || ""}
              onChange={(e) => handlePropChange("lineHeight", e.target.value)}
              placeholder="1.5"
            />
          </div>,
          <div key="align" className="eb-field">
            <label className="eb-label">Align</label>
            <select
              className="eb-input"
              value={localProps.align || "left"}
              onChange={(e) => handlePropChange("align", e.target.value)}
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </div>,
          <div key="padding" className="eb-field">
            <label className="eb-label">Padding (4 sides)</label>
            <div className="eb-grid-2">
              <input
                type="text"
                className="eb-input"
                value={localProps.paddingTop || ""}
                onChange={(e) => handlePropChange("paddingTop", e.target.value)}
                placeholder="Top (10px)"
              />
              <input
                type="text"
                className="eb-input"
                value={localProps.paddingRight || ""}
                onChange={(e) =>
                  handlePropChange("paddingRight", e.target.value)
                }
                placeholder="Right (10px)"
              />
              <input
                type="text"
                className="eb-input"
                value={localProps.paddingBottom || ""}
                onChange={(e) =>
                  handlePropChange("paddingBottom", e.target.value)
                }
                placeholder="Bottom (10px)"
              />
              <input
                type="text"
                className="eb-input"
                value={localProps.paddingLeft || ""}
                onChange={(e) =>
                  handlePropChange("paddingLeft", e.target.value)
                }
                placeholder="Left (10px)"
              />
            </div>
            <input
              type="text"
              className="eb-input"
              value={localProps.padding || ""}
              onChange={(e) => handlePropChange("padding", e.target.value)}
              placeholder="Fallback shorthand (10px 12px)"
              style={{ marginTop: "8px" }}
            />
          </div>,
        );
        break;

      case "button":
        inputs.push(
          <div key="text" className="eb-field">
            <label className="eb-label">Button Text</label>
            <input
              type="text"
              className="eb-input"
              value={localProps.text || ""}
              onChange={(e) => handlePropChange("text", e.target.value)}
            />
          </div>,
          <div key="href" className="eb-field">
            <label className="eb-label">Link URL</label>
            <input
              type="text"
              className="eb-input"
              value={localProps.href || ""}
              onChange={(e) => handlePropChange("href", e.target.value)}
              placeholder="https://example.com"
            />
          </div>,
          <ColorField
            key="backgroundColor"
            label="Background Color"
            value={localProps.backgroundColor}
            swatch="#007bff"
            onChange={(v) => handlePropChange("backgroundColor", v)}
          />,
          <div key="color" className="eb-field">
            <label className="eb-label">Text Color</label>
            <input
              type="color"
              className="eb-input eb-input--color"
              value={localProps.color || "#ffffff"}
              onChange={(e) => handlePropChange("color", e.target.value)}
            />
          </div>,
          <div key="borderRadius" className="eb-field">
            <label className="eb-label">Border Radius</label>
            <input
              type="text"
              className="eb-input"
              value={localProps.borderRadius || ""}
              onChange={(e) => handlePropChange("borderRadius", e.target.value)}
              placeholder="6px"
            />
          </div>,
          <div key="padding" className="eb-field">
            <label className="eb-label">Padding</label>
            <div className="eb-grid-2">
              <input
                type="text"
                className="eb-input"
                value={localProps.paddingV || ""}
                onChange={(e) => handlePropChange("paddingV", e.target.value)}
                placeholder="Vertical (8px)"
              />
              <input
                type="text"
                className="eb-input"
                value={localProps.paddingH || ""}
                onChange={(e) => handlePropChange("paddingH", e.target.value)}
                placeholder="Horizontal (12px)"
              />
            </div>
          </div>,
          <div key="align" className="eb-field">
            <label className="eb-label">Align</label>
            <select
              className="eb-input"
              value={localProps.align || "left"}
              onChange={(e) => handlePropChange("align", e.target.value)}
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </div>,
        );
        break;

      case "image":
        const isImageLinkEnabled =
          localProps.isLinkEnabled ?? !!localProps.href;
        inputs.push(
          <div key="src" className="eb-field">
            <label className="eb-label">Image URL</label>
            <div style={{ display: "flex", gap: "8px" }}>
              <input
                type="text"
                className="eb-input"
                value={localProps.src || ""}
                onChange={(e) => handlePropChange("src", e.target.value)}
                placeholder="https://example.com/image.jpg"
                style={{ flex: 1 }}
              />
              <button
                onClick={() => setShowImageUpload(true)}
                className="eb-btn-upload btn_upload"
              >
                <Upload className="upload_icon" /> <span>Upload</span>
              </button>
            </div>
            {localProps.src && (
              <div className="eb-image-preview">
                <img src={localProps.src} alt="Preview" />
              </div>
            )}
          </div>,
          <div key="width" className="eb-field">
            <label className="eb-label">Width</label>
            <input
              type="text"
              className="eb-input"
              value={localProps.width || ""}
              onChange={(e) => handlePropChange("width", e.target.value)}
              placeholder="auto or 300px"
            />
          </div>,
          <div key="alt" className="eb-field">
            <label className="eb-label">Alt Text</label>
            <input
              type="text"
              className="eb-input"
              value={localProps.alt || ""}
              onChange={(e) => handlePropChange("alt", e.target.value)}
            />
          </div>,
          <div key="imageLinkEnabled" className="eb-field">
            <label
              className="eb-label"
              style={{ display: "flex", alignItems: "center", gap: "8px" }}
            >
              <input
                type="checkbox"
                checked={isImageLinkEnabled}
                onChange={(e) =>
                  handlePropChange("isLinkEnabled", e.target.checked)
                }
              />
              Make this image clickable
            </label>
          </div>,
          ...(isImageLinkEnabled
            ? [
                <div key="href" className="eb-field">
                  <label className="eb-label">Link URL</label>
                  <input
                    type="text"
                    className="eb-input"
                    value={localProps.href || ""}
                    onChange={(e) => handlePropChange("href", e.target.value)}
                    placeholder="https://example.com"
                  />
                </div>,
                <div key="linkTarget" className="eb-field">
                  <label className="eb-label">Open Link In</label>
                  <select
                    className="eb-input"
                    value={localProps.linkTarget || "_self"}
                    onChange={(e) =>
                      handlePropChange("linkTarget", e.target.value)
                    }
                  >
                    <option value="_self">Same Tab</option>
                    <option value="_blank">New Tab</option>
                  </select>
                </div>,
              ]
            : []),
        );
        break;

      case "divider":
        inputs.push(
          <div key="borderColor" className="eb-field">
            <label className="eb-label">Border Color</label>
            <input
              type="color"
              className="eb-input eb-input--color"
              value={localProps.borderColor || "#dddddd"}
              onChange={(e) => handlePropChange("borderColor", e.target.value)}
            />
          </div>,
          <div key="borderWidth" className="eb-field">
            <label className="eb-label">Border Width</label>
            <input
              type="text"
              className="eb-input"
              value={localProps.borderWidth || ""}
              onChange={(e) => handlePropChange("borderWidth", e.target.value)}
              placeholder="1px"
            />
          </div>,
          <div key="style" className="eb-field">
            <label className="eb-label">Style</label>
            <select
              className="eb-input"
              value={localProps.style || "solid"}
              onChange={(e) => handlePropChange("style", e.target.value)}
            >
              <option value="solid">Solid</option>
              <option value="dashed">Dashed</option>
              <option value="dotted">Dotted</option>
            </select>
          </div>,
        );
        break;

      case "spacer":
        inputs.push(
          <div key="height" className="eb-field">
            <label className="eb-label">Height</label>
            <input
              type="text"
              className="eb-input"
              value={localProps.height || ""}
              onChange={(e) => handlePropChange("height", e.target.value)}
              placeholder="20px"
            />
          </div>,
        );
        break;

      case "video":
        inputs.push(
          <div key="src" className="eb-field">
            <label className="eb-label">Video URL</label>
            <input
              type="text"
              className="eb-input"
              value={localProps.src || ""}
              onChange={(e) => handlePropChange("src", e.target.value)}
              placeholder="https://youtube.com/embed/... or video.mp4"
            />
          </div>,
          <div key="poster" className="eb-field">
            <label className="eb-label">Poster Image URL</label>
            <input
              type="text"
              className="eb-input"
              value={localProps.poster || ""}
              onChange={(e) => handlePropChange("poster", e.target.value)}
              placeholder="https://example.com/thumbnail.jpg"
            />
          </div>,
          <div key="width" className="eb-field">
            <label className="eb-label">Width</label>
            <input
              type="text"
              className="eb-input"
              value={localProps.width || ""}
              onChange={(e) => handlePropChange("width", e.target.value)}
              placeholder="100% or 600px"
            />
          </div>,
          <div key="height" className="eb-field">
            <label className="eb-label">Height</label>
            <input
              type="text"
              className="eb-input"
              value={localProps.height || ""}
              onChange={(e) => handlePropChange("height", e.target.value)}
              placeholder="auto or 400px"
            />
          </div>,
          <div key="align" className="eb-field">
            <label className="eb-label">Align</label>
            <select
              className="eb-input"
              value={localProps.align || "center"}
              onChange={(e) => handlePropChange("align", e.target.value)}
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </div>,
          <div key="video-help" className="eb-info-box">
            💡 Email clients can't play inline video. The poster image is shown
            and links to the video URL (opens in a new tab). Add a Poster Image
            URL for the best result.
          </div>,
        );
        break;

      case "html":
        inputs.push(
          <div key="html" className="eb-field">
            <label className="eb-label">HTML Code</label>
            <textarea
              className="eb-input eb-input--textarea-tall eb-input--mono"
              value={localProps.html || ""}
              onChange={(e) => handlePropChange("html", e.target.value)}
              placeholder="<div style='color:red;'>Hello</div>"
            />
          </div>,
          <div key="align" className="eb-field">
            <label className="eb-label">Align</label>
            <select
              className="eb-input"
              value={localProps.align || "left"}
              onChange={(e) => handlePropChange("align", e.target.value)}
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </div>,
          <div key="padding" className="eb-field">
            <label className="eb-label">Padding</label>
            <input
              type="text"
              className="eb-input"
              value={localProps.padding || ""}
              onChange={(e) => handlePropChange("padding", e.target.value)}
              placeholder="10px"
            />
          </div>,
          <ColorField
            key="backgroundColor"
            label="Background Color"
            value={localProps.backgroundColor}
            swatch="#ffffff"
            onChange={(v) => handlePropChange("backgroundColor", v)}
          />,
        );
        break;

      case "section":
        inputs.push(
          <ColorField
            key="backgroundColor"
            label="Background Color"
            value={localProps.backgroundColor}
            swatch="#ffffff"
            onChange={(v) => handlePropChange("backgroundColor", v)}
          />,
          <div key="padding" className="eb-field">
            <label className="eb-label">Padding</label>
            <input
              type="text"
              className="eb-input"
              value={localProps.padding || ""}
              onChange={(e) => handlePropChange("padding", e.target.value)}
              placeholder="20px"
            />
          </div>,
        );
        break;

      case "columns":
        const columnCount = localProps.columnCount || 2;
        const widthInputs: React.ReactNode[] = [];

        const handleColumnCountChange = (newCount: number) => {
          const oldCount = columnCount;
          const allComponents: EmailComponent[] = [];
          for (let i = 1; i <= oldCount; i++) {
            const colKey = `column${i}` as
              | "column1"
              | "column2"
              | "column3"
              | "column4";
            const columnComponents =
              (component as ColumnsComponent)[colKey] || [];
            allComponents.push(...columnComponents);
          }
          const newColumns: Record<string, EmailComponent[] | number> = {};
          for (let i = 1; i <= newCount; i++) {
            newColumns[`column${i}`] = [];
          }
          allComponents.forEach((comp, index) => {
            (
              newColumns[`column${(index % newCount) + 1}`] as EmailComponent[]
            ).push(comp);
          });
          for (let i = 1; i <= newCount; i++) {
            newColumns[`width${i}`] = 0;
          }
          updateComponent(component.id, {
            props: { ...localProps, columnCount: newCount },
            ...newColumns,
          });
        };

        const columnPresets: Record<
          number,
          { name: string; widths: number[] }[]
        > = {
          2: [
            { name: "50-50", widths: [50, 50] },
            { name: "70-30", widths: [70, 30] },
            { name: "30-70", widths: [30, 70] },
            { name: "60-40", widths: [60, 40] },
          ],
          3: [
            { name: "33-33-33", widths: [33, 34, 33] },
            { name: "25-50-25", widths: [25, 50, 25] },
            { name: "40-30-30", widths: [40, 30, 30] },
            { name: "20-60-20", widths: [20, 60, 20] },
          ],
          4: [
            { name: "25×4", widths: [25, 25, 25, 25] },
            { name: "40-20-20-20", widths: [40, 20, 20, 20] },
            { name: "30-30-20-20", widths: [30, 30, 20, 20] },
          ],
        };

        const applyPreset = (widths: number[]) => {
          const updates: Record<string, number> = {};
          widths.forEach((width, index) => {
            updates[`width${index + 1}`] = width;
          });
          handlePropChange("__bulk__", updates);
        };

        widthInputs.push(
          <div key="help" className="eb-info-box">
            💡 Changing column count redistributes your content. Use presets for
            quick layouts.
          </div>,
          <div key="columnCount" className="eb-field">
            <label className="eb-label">Number of Columns</label>
            <select
              className="eb-input"
              value={columnCount}
              onChange={(e) =>
                handleColumnCountChange(parseInt(e.target.value))
              }
            >
              <option value={1}>1 Column</option>
              <option value={2}>2 Columns</option>
              <option value={3}>3 Columns</option>
              <option value={4}>4 Columns</option>
            </select>
          </div>,
        );

        const presetsForCount = columnPresets[columnCount] || [];
        if (presetsForCount.length > 0) {
          widthInputs.push(
            <div key="presets" className="eb-field">
              <label className="eb-label">Quick Layouts</label>
              <div className="eb-presets-wrap">
                {presetsForCount.map(
                  (preset: { name: string; widths: number[] }, idx: number) => (
                    <button
                      key={idx}
                      className="eb-btn-preset"
                      onClick={() => applyPreset(preset.widths)}
                    >
                      {preset.name}
                    </button>
                  ),
                )}
              </div>
            </div>,
          );
        }

        for (let i = 1; i <= columnCount; i++) {
          const widthKey = `width${i}`;
          widthInputs.push(
            <div key={widthKey} className="eb-field">
              <label className="eb-label">Column {i} Width (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                className="eb-input"
                value={localProps[widthKey] || 0}
                onChange={(e) =>
                  handlePropChange(widthKey, parseInt(e.target.value) || 0)
                }
                placeholder={`${Math.round(100 / columnCount)}% (auto)`}
              />
            </div>,
          );
        }

        const totalWidth = Array.from({ length: columnCount }).reduce<number>(
          (sum, _, i) => sum + (localProps[`width${i + 1}`] || 0),
          0,
        );
        if (totalWidth > 0) {
          widthInputs.push(
            <div key="total" className="eb-total-row">
              <span>Total:</span>
              <span
                className={`eb-badge ${totalWidth === 100 ? "eb-badge--green" : "eb-badge--warn"}`}
              >
                {totalWidth}% {totalWidth === 100 ? "✓ Good" : "⚠️ Off"}
              </span>
            </div>,
          );
        }

        widthInputs.push(
          <ColorField
            key="row-backgroundColor"
            label="Row Background Color"
            value={localProps.backgroundColor}
            swatch="#ffffff"
            onChange={(v) => handlePropChange("backgroundColor", v)}
          />,
          <div key="column-settings-divider" className="eb-section-divider">
            <span className="eb-section-divider__label">Column Settings</span>
          </div>,
        );

        for (let i = 1; i <= columnCount; i++) {
          const settingsKey = `columnSettings${i}`;
          const settings = localProps[settingsKey] || {};
          widthInputs.push(
            <div key={`col-${i}-settings`} className="eb-card">
              <div className="eb-card__label">Column {i}</div>
              <ColorField
                label="Background Color"
                value={settings.backgroundColor}
                swatch="#ffffff"
                onChange={(v) =>
                  handlePropChange(settingsKey, {
                    ...settings,
                    backgroundColor: v,
                  })
                }
              />
              <div className="eb-field">
                <label className="eb-label">Padding</label>
                <input
                  type="text"
                  className="eb-input"
                  value={settings.padding || ""}
                  onChange={(e) =>
                    handlePropChange(settingsKey, {
                      ...settings,
                      padding: e.target.value,
                    })
                  }
                  placeholder="10px"
                />
              </div>
              <div className="eb-field">
                <label className="eb-label">Alignment</label>
                <select
                  className="eb-input"
                  value={settings.align || "left"}
                  onChange={(e) =>
                    handlePropChange(settingsKey, {
                      ...settings,
                      align: e.target.value,
                    })
                  }
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </div>
            </div>,
          );
        }

        inputs.push(...widthInputs);
        break;

      case "social":
        const icons = localProps.icons ?? getSocialLinks(localProps);
        inputs.push(
          <div key="align" className="eb-field">
            <label className="eb-label">Align</label>
            <select
              className="eb-input"
              value={localProps.align || "center"}
              onChange={(e) => handlePropChange("align", e.target.value)}
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </div>,
          <div key="iconSize" className="eb-field">
            <label className="eb-label">Icon Size</label>
            <input
              type="text"
              className="eb-input"
              value={localProps.iconSize || ""}
              onChange={(e) => handlePropChange("iconSize", e.target.value)}
              placeholder="32px"
            />
          </div>,
          <div key="icons-header" className="eb-list-header">
            <span className="eb-label" style={{ margin: 0 }}>
              Social Icons
            </span>
            <button
              className="eb-btn-add"
              onClick={() => {
                const newIcons = [
                  ...icons,
                  { platform: "facebook", url: "https://facebook.com" },
                ];
                handlePropChange("icons", newIcons);
              }}
            >
              + Add Icon
            </button>
          </div>,
        );

        icons.forEach(
          (icon: { platform: string; url: string }, index: number) => {
            inputs.push(
              <div key={`icon-${index}`} className="eb-card">
                <div className="eb-field">
                  <label className="eb-label">Platform</label>
                  <select
                    className="eb-input"
                    value={icon.platform || "facebook"}
                    onChange={(e) => {
                      const newIcons = [...icons];
                      newIcons[index] = {
                        ...newIcons[index],
                        platform: e.target.value,
                      };
                      handlePropChange("icons", newIcons);
                    }}
                  >
                    <option value="facebook">Facebook</option>
                    <option value="twitter">Twitter</option>
                    <option value="instagram">Instagram</option>
                    <option value="linkedin">LinkedIn</option>
                    <option value="youtube">YouTube</option>
                    <option value="github">GitHub</option>
                    <option value="pinterest">Pinterest</option>
                    <option value="tiktok">TikTok</option>
                    <option value="snapchat">Snapchat</option>
                    <option value="reddit">Reddit</option>
                  </select>
                </div>
                <div className="eb-field">
                  <label className="eb-label">URL</label>
                  <input
                    type="text"
                    className="eb-input"
                    value={icon.url || ""}
                    onChange={(e) => {
                      const newIcons = [...icons];
                      newIcons[index] = {
                        ...newIcons[index],
                        url: e.target.value,
                      };
                      handlePropChange("icons", newIcons);
                    }}
                    placeholder="https://..."
                  />
                </div>
                <button
                  className="eb-btn-remove"
                  onClick={() => {
                    const newIcons = icons.filter(
                      (_: unknown, i: number) => i !== index,
                    );
                    handlePropChange("icons", newIcons);
                  }}
                >
                  Remove
                </button>
              </div>,
            );
          },
        );
        break;

      case "accordion":
        const accordionItems = localProps.items || [];
        inputs.push(
          <div key="accordion-header" className="eb-list-header">
            <span className="eb-label" style={{ margin: 0 }}>
              Accordion Items
            </span>
            <button
              className="eb-btn-add"
              onClick={() => {
                const newItems = [
                  ...accordionItems,
                  {
                    title: "New Question",
                    content: "Answer here",
                    isOpen: true,
                  },
                ];
                handlePropChange("items", newItems);
              }}
            >
              + Add Item
            </button>
          </div>,
        );

        accordionItems.forEach(
          (
            item: { title: string; content: string; isOpen?: boolean },
            index: number,
          ) => {
            inputs.push(
              <div key={`accordion-${index}`} className="eb-card">
                <div className="eb-field">
                  <label className="eb-label">Title</label>
                  <input
                    type="text"
                    className="eb-input"
                    value={item.title || ""}
                    onChange={(e) => {
                      const newItems = [...accordionItems];
                      newItems[index] = {
                        ...newItems[index],
                        title: e.target.value,
                      };
                      handlePropChange("items", newItems);
                    }}
                  />
                </div>
                <div className="eb-field">
                  <label className="eb-label">Content</label>
                  <textarea
                    className="eb-input eb-input--textarea"
                    value={item.content || ""}
                    onChange={(e) => {
                      const newItems = [...accordionItems];
                      newItems[index] = {
                        ...newItems[index],
                        content: e.target.value,
                      };
                      handlePropChange("items", newItems);
                    }}
                  />
                </div>
                {/* <div className="eb-field">
                  <label className="eb-checkbox-label">
                    <input
                      type="checkbox"
                      checked={item.isOpen || false}
                      onChange={(e) => {
                        const newItems = [...accordionItems];
                        newItems[index] = {
                          ...newItems[index],
                          isOpen: e.target.checked,
                        };
                        handlePropChange("items", newItems);
                      }}
                    />
                    Open by default
                  </label>
                </div> */}
                <button
                  className="eb-btn-remove"
                  onClick={() => {
                    const newItems = accordionItems.filter(
                      (_: unknown, i: number) => i !== index,
                    );
                    handlePropChange("items", newItems);
                  }}
                >
                  Remove
                </button>
              </div>,
            );
          },
        );

        inputs.push(
          <div key="titleColor" className="eb-field">
            <label className="eb-label">Title Color</label>
            <input
              type="color"
              className="eb-input eb-input--color"
              value={localProps.titleColor || "#212529"}
              onChange={(e) => handlePropChange("titleColor", e.target.value)}
            />
          </div>,
          <div key="titleBackground" className="eb-field">
            <label className="eb-label">Title Background</label>
            <input
              type="color"
              className="eb-input eb-input--color"
              value={localProps.titleBackground || "#f8f9fa"}
              onChange={(e) =>
                handlePropChange("titleBackground", e.target.value)
              }
            />
          </div>,
        );
        break;

      case "carousel":
        const carouselItems = localProps.items || [];
        inputs.push(
          <div key="carousel-header" className="eb-list-header">
            <span className="eb-label" style={{ margin: 0 }}>
              Carousel Slides
            </span>
            <button
              className="eb-btn-add"
              onClick={() => {
                const newItems = [
                  ...carouselItems,
                  {
                    image: "https://placehold.co/600x400",
                    title: "Product",
                    description: "",
                    link: "#",
                    buttonText: "Shop Now",
                  },
                ];
                handlePropChange("items", newItems);
              }}
            >
              + Add Slide
            </button>
          </div>,
        );

        carouselItems.forEach(
          (
            item: {
              image: string;
              title?: string;
              description?: string;
              link?: string;
              buttonText?: string;
            },
            index: number,
          ) => {
            inputs.push(
              <div key={`carousel-${index}`} className="eb-card">
                <div className="eb-field">
                  <label className="eb-label">Image URL</label>
                  <input
                    type="text"
                    className="eb-input"
                    value={item.image || ""}
                    onChange={(e) => {
                      const newItems = [...carouselItems];
                      newItems[index] = {
                        ...newItems[index],
                        image: e.target.value,
                      };
                      handlePropChange("items", newItems);
                    }}
                    placeholder="https://..."
                  />
                </div>
                <div className="eb-field">
                  <label className="eb-label">Title</label>
                  <input
                    type="text"
                    className="eb-input"
                    value={item.title || ""}
                    onChange={(e) => {
                      const newItems = [...carouselItems];
                      newItems[index] = {
                        ...newItems[index],
                        title: e.target.value,
                      };
                      handlePropChange("items", newItems);
                    }}
                  />
                </div>
                <div className="eb-field">
                  <label className="eb-label">Description</label>
                  <input
                    type="text"
                    className="eb-input"
                    value={item.description || ""}
                    onChange={(e) => {
                      const newItems = [...carouselItems];
                      newItems[index] = {
                        ...newItems[index],
                        description: e.target.value,
                      };
                      handlePropChange("items", newItems);
                    }}
                  />
                </div>
                <div className="eb-field">
                  <label className="eb-label">Button Text</label>
                  <input
                    type="text"
                    className="eb-input"
                    value={item.buttonText || ""}
                    onChange={(e) => {
                      const newItems = [...carouselItems];
                      newItems[index] = {
                        ...newItems[index],
                        buttonText: e.target.value,
                      };
                      handlePropChange("items", newItems);
                    }}
                  />
                </div>
                <div className="eb-field">
                  <label className="eb-label">Link</label>
                  <input
                    type="text"
                    className="eb-input"
                    value={item.link || ""}
                    onChange={(e) => {
                      const newItems = [...carouselItems];
                      newItems[index] = {
                        ...newItems[index],
                        link: e.target.value,
                      };
                      handlePropChange("items", newItems);
                    }}
                    placeholder="https://..."
                  />
                </div>
                <button
                  className="eb-btn-remove"
                  onClick={() => {
                    const newItems = carouselItems.filter(
                      (_: unknown, i: number) => i !== index,
                    );
                    handlePropChange("items", newItems);
                  }}
                >
                  Remove
                </button>
              </div>,
            );
          },
        );

        inputs.push(
          <div key="height" className="eb-field">
            <label className="eb-label">Height</label>
            <input
              type="text"
              className="eb-input"
              value={localProps.height || "400px"}
              onChange={(e) => handlePropChange("height", e.target.value)}
              placeholder="400px"
            />
          </div>,
          <div key="showDots" className="eb-field">
            <label className="eb-checkbox-label">
              <input
                type="checkbox"
                checked={localProps.showDots !== false}
                onChange={(e) => handlePropChange("showDots", e.target.checked)}
              />
              Show Navigation Dots
            </label>
          </div>,
        );
        break;

      case "menu":
        const menuItems = localProps.items || [];
        inputs.push(
          <div key="menu-header" className="eb-list-header">
            <span className="eb-label" style={{ margin: 0 }}>
              Menu Items
            </span>
            <button
              className="eb-btn-add"
              onClick={() => {
                const newItems = [
                  ...menuItems,
                  { label: "New Link", href: "#" },
                ];
                handlePropChange("items", newItems);
              }}
            >
              + Add Link
            </button>
          </div>,
        );

        menuItems.forEach(
          (item: { label: string; href: string }, index: number) => {
            inputs.push(
              <div key={`menu-${index}`} className="eb-card">
                <div className="eb-field">
                  <label className="eb-label">Label</label>
                  <input
                    type="text"
                    className="eb-input"
                    value={item.label || ""}
                    onChange={(e) => {
                      const newItems = [...menuItems];
                      newItems[index] = {
                        ...newItems[index],
                        label: e.target.value,
                      };
                      handlePropChange("items", newItems);
                    }}
                  />
                </div>
                <div className="eb-field">
                  <label className="eb-label">URL</label>
                  <input
                    type="text"
                    className="eb-input"
                    value={item.href || ""}
                    onChange={(e) => {
                      const newItems = [...menuItems];
                      newItems[index] = {
                        ...newItems[index],
                        href: e.target.value,
                      };
                      handlePropChange("items", newItems);
                    }}
                    placeholder="https://..."
                  />
                </div>
                <button
                  className="eb-btn-remove"
                  onClick={() => {
                    const newItems = menuItems.filter(
                      (_: unknown, i: number) => i !== index,
                    );
                    handlePropChange("items", newItems);
                  }}
                >
                  Remove
                </button>
              </div>,
            );
          },
        );

        inputs.push(
          <div key="layout" className="eb-field">
            <label className="eb-label">Layout</label>
            <select
              className="eb-input"
              value={localProps.layout || "horizontal"}
              onChange={(e) => handlePropChange("layout", e.target.value)}
            >
              <option value="horizontal">Horizontal</option>
              <option value="vertical">Vertical</option>
            </select>
          </div>,
          <ColorField
            key="backgroundColor"
            label="Background Color"
            value={localProps.backgroundColor}
            swatch="#4F46E5"
            onChange={(v) => handlePropChange("backgroundColor", v)}
          />,
          <div key="textColor" className="eb-field">
            <label className="eb-label">Text Color</label>
            <input
              type="color"
              className="eb-input eb-input--color"
              value={localProps.textColor || "#ffffff"}
              onChange={(e) => handlePropChange("textColor", e.target.value)}
            />
          </div>,
          <div key="fontSize" className="eb-field">
            <label className="eb-label">Font Size</label>
            <input
              type="text"
              className="eb-input"
              value={localProps.fontSize || ""}
              onChange={(e) => handlePropChange("fontSize", e.target.value)}
              placeholder="14px"
            />
          </div>,
          <div key="padding" className="eb-field">
            <label className="eb-label">Padding</label>
            <input
              type="text"
              className="eb-input"
              value={localProps.padding || ""}
              onChange={(e) => handlePropChange("padding", e.target.value)}
              placeholder="15px 20px"
            />
          </div>,
        );
        break;

      case "conditional":
        const variants = localProps.variants || [];
        const activeVariantIndex = localProps.activeVariant || 0;

        inputs.push(
          <div key="conditional-header" className="eb-list-header">
            <span className="eb-label" style={{ margin: 0 }}>
              A/B Variants
            </span>
            <button
              className="eb-btn-add"
              onClick={() => {
                const newVariants = [
                  ...variants,
                  {
                    name: `Variant ${variants.length + 1}`,
                    condition: "",
                    components: [],
                  },
                ];
                handlePropChange("variants", newVariants);
              }}
            >
              + Add Variant
            </button>
          </div>,
        );

        variants.forEach(
          (
            variant: {
              name: string;
              condition: string;
              components: EmailComponent[];
            },
            index: number,
          ) => {
            const isActive = index === activeVariantIndex;
            inputs.push(
              <div
                key={`variant-${index}`}
                className={`eb-card ${isActive ? "eb-card--active" : ""}`}
              >
                <div className="eb-field">
                  <label className="eb-label">Variant Name</label>
                  <input
                    type="text"
                    className="eb-input"
                    value={variant.name || ""}
                    onChange={(e) => {
                      const newVariants = [...variants];
                      newVariants[index] = {
                        ...newVariants[index],
                        name: e.target.value,
                      };
                      handlePropChange("variants", newVariants);
                    }}
                  />
                </div>
                <div className="eb-field">
                  <label className="eb-label">Condition (merge tag)</label>
                  <input
                    type="text"
                    className="eb-input eb-input--mono"
                    value={variant.condition || ""}
                    onChange={(e) => {
                      const newVariants = [...variants];
                      newVariants[index] = {
                        ...newVariants[index],
                        condition: e.target.value,
                      };
                      handlePropChange("variants", newVariants);
                    }}
                    placeholder="{{if user.isPremium}}"
                  />
                </div>
                <div style={{ display: "flex", gap: "6px" }}>
                  <button
                    className={`eb-btn-variant ${isActive ? "eb-btn-variant--active" : ""}`}
                    onClick={() => handlePropChange("activeVariant", index)}
                  >
                    {isActive ? "✓ Active" : "Preview"}
                  </button>
                  <button
                    className="eb-btn-remove"
                    onClick={() => {
                      const newVariants = variants.filter(
                        (_: unknown, i: number) => i !== index,
                      );
                      handlePropChange("variants", newVariants);
                      if (activeVariantIndex >= newVariants.length)
                        handlePropChange("activeVariant", 0);
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>,
            );
          },
        );

        inputs.push(
          <div key="info" className="eb-info-box">
            💡 <strong>Tip:</strong> Add components to each variant by selecting
            it above. Use merge tags like <code>{"{{if user.isPremium}}"}</code>{" "}
            for conditions.
          </div>,
        );
        break;

      default:
        inputs.push(
          <div key="none" className="eb-empty">
            No editable properties for this component.
          </div>,
        );
        break;
    }
    return inputs;
  };

  return (
    <div
      className="eb-panel"
      style={{
        width: "100%",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          padding: "10px 12px",
          gap: "6px",
          borderBottom: "1px solid var(--eb-border)",
          background:
            "linear-gradient(135deg, var(--eb-surface-raised) 0%, color-mix(in srgb, var(--eb-surface-raised) 85%, var(--eb-surface) 15%) 100%)",
          boxShadow:
            "0 1px 0 color-mix(in srgb, var(--eb-border) 60%, transparent)",
          position: "relative",
        }}
      >
        {/* Accent bar */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: "3px",
            background: "var(--eb-accent, #6366f1)",
            borderRadius: "0 2px 2px 0",
          }}
        />

        <div style={{ flex: 1, minWidth: 0, paddingLeft: "8px" }}>
          <span
            style={{
              fontSize: "11px",
              fontWeight: 700,
              color: "var(--eb-text)",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              opacity: 0.9,
            }}
          >
            {component.type}
          </span>
        </div>

        {/* Divider */}
        <div
          style={{
            width: "1px",
            height: "18px",
            background: "var(--eb-border)",
            margin: "0 2px",
          }}
        />

        <button
          onClick={() => cloneComponent(component.id)}
          title="Clone"
          style={{
            padding: "5px",
            background: "transparent",
            border: "1px solid transparent",
            borderRadius: "5px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            color: "var(--eb-text)",
            opacity: 0.6,
            transition: "all 0.15s ease",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.opacity = "1";
            (e.currentTarget as HTMLButtonElement).style.background =
              "var(--eb-surface)";
            (e.currentTarget as HTMLButtonElement).style.borderColor =
              "var(--eb-border)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.opacity = "0.6";
            (e.currentTarget as HTMLButtonElement).style.background =
              "transparent";
            (e.currentTarget as HTMLButtonElement).style.borderColor =
              "transparent";
          }}
        >
          <Copy size={14} />
        </button>

        <button
          onClick={handleDelete}
          title="Delete"
          style={{
            padding: "5px",
            background: "transparent",
            border: "1px solid transparent",
            borderRadius: "5px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            color: "var(--eb-danger)",
            opacity: 0.6,
            transition: "all 0.15s ease",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.opacity = "1";
            (e.currentTarget as HTMLButtonElement).style.background =
              "color-mix(in srgb, var(--eb-danger) 12%, transparent)";
            (e.currentTarget as HTMLButtonElement).style.borderColor =
              "color-mix(in srgb, var(--eb-danger) 40%, transparent)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.opacity = "0.6";
            (e.currentTarget as HTMLButtonElement).style.background =
              "transparent";
            (e.currentTarget as HTMLButtonElement).style.borderColor =
              "transparent";
          }}
        >
          <Trash2 size={14} />
        </button>

        <button
          onClick={() => setSelectedComponent(null)}
          title="Close"
          style={{
            padding: "5px",
            background: "transparent",
            border: "1px solid transparent",
            borderRadius: "5px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            color: "var(--eb-text)",
            opacity: 0.4,
            transition: "all 0.15s ease",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.opacity = "1";
            (e.currentTarget as HTMLButtonElement).style.background =
              "var(--eb-surface)";
            (e.currentTarget as HTMLButtonElement).style.borderColor =
              "var(--eb-border)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.opacity = "0.4";
            (e.currentTarget as HTMLButtonElement).style.background =
              "transparent";
            (e.currentTarget as HTMLButtonElement).style.borderColor =
              "transparent";
          }}
        >
          <X size={14} />
        </button>
      </div>
      <div
        className="eb-panel-body"
        style={{ display: "flex", flexDirection: "column", gap: "5px" }}
      >
        {renderInputs()}
      </div>
      {showImageUpload && (
        <ImageUploadModal
          currentImageUrl={localProps.src || ""}
          onImageSelect={(url) => {
            handlePropChange("src", url);
            setShowImageUpload(false);
          }}
          onClose={() => setShowImageUpload(false)}
        />
      )}
    </div>
  );
};
