import { useState } from "react";
import { latest } from "@maplibre/maplibre-gl-style-spec";
import type { GeoJSONSourceSpecification, VectorSourceSpecification } from "maplibre-gl";
import { useTranslation } from "react-i18next";

import { Block } from "../Block";
import { FieldJson } from "../FieldJson";
import { InputCheckbox } from "../InputCheckbox";
import { FieldString } from "../FieldString";

type IdSource = GeoJSONSourceSpecification | VectorSourceSpecification;

type SourceFeatureIdFieldsProps = {
  source: IdSource
  onChange(source: IdSource): void
};

function isSourceLayerMapping(value: unknown): value is Record<string, string> {
  return value !== null && typeof value === "object" && !Array.isArray(value) &&
    Object.values(value).every(property => typeof property === "string");
}

export function SourceFeatureIdFields({ source, onChange }: SourceFeatureIdFieldsProps) {
  const { t } = useTranslation();
  const [invalidMapping, setInvalidMapping] = useState(false);
  const { promoteId } = source;
  const fieldSpec = source.type === "vector" ? latest.source_vector.promoteId : latest.source_geojson.promoteId;
  const property = typeof promoteId === "string" ? promoteId : undefined;
  const mapping = isSourceLayerMapping(promoteId) ? promoteId : undefined;
  const mappingError = invalidMapping ? t("Enter a JSON object mapping source layer names to property names.") : undefined;

  function updatePromoteId(value: IdSource["promoteId"]) {
    const updated = { ...source, promoteId: value };
    if (updated.type === "geojson" && value !== undefined) delete updated.generateId;
    onChange(updated);
  }

  return <>
    {source.type === "geojson" && <Block label={t("Generate feature IDs")} fieldSpec={latest.source_geojson.generateId}>
      <InputCheckbox
        value={source.generateId}
        onChange={(enabled: boolean) => {
          const updated = { ...source, generateId: enabled || undefined };
          if (enabled) delete updated.promoteId;
          onChange(updated);
        }}
      />
    </Block>}
    <FieldString
      label={t("Feature ID property")}
      aria-label={t("Feature ID property")}
      fieldSpec={fieldSpec}
      value={property}
      onChange={value => {
        setInvalidMapping(false);
        updatePromoteId(value || undefined);
      }}
    />
    {source.type === "vector" && <Block
      label={t("Feature ID properties by source layer")}
      fieldSpec={fieldSpec}
      data-wd-key="source-promote-id-mapping"
      error={mappingError ? { message: mappingError } : undefined}
    >
      <FieldJson
        value={mapping}
        lintType="json"
        optional
        onChange={value => {
          if (value === undefined) {
            setInvalidMapping(false);
            if (mapping !== undefined) updatePromoteId(undefined);
          } else if (isSourceLayerMapping(value)) {
            setInvalidMapping(false);
            updatePromoteId(value);
          } else {
            setInvalidMapping(true);
          }
        }}
      />
      {mappingError && <div role="alert">{mappingError}</div>}
    </Block>}
  </>;
}
