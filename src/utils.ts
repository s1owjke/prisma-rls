import { Prisma, PrismaClientExtends } from "@prisma/client/extension";

import { AllOperationsArgs, DMMF, DMMFField, DMMFModel, FieldsMap, KeySetsMap, ObjectEntry, UniqueFieldsMap } from "./types.js";

export function buildFieldsMap(dmmf: DMMF): { fieldsMap: FieldsMap; uniqueFields: UniqueFieldsMap; keySets: KeySetsMap } {
  const fieldsMap: FieldsMap = {};
  const uniqueFields: UniqueFieldsMap = {};
  const keySets: KeySetsMap = {};

  for (const model of dmmf.datamodel.models) {
    fieldsMap[model.name] = Object.fromEntries(model.fields.map((field) => [field.name, field]));

    uniqueFields[model.name] = [
      ...model.uniqueFields.map((uniqueField) => uniqueField.join("_")),
      ...(model.primaryKey ? [model.primaryKey.fields.join("_")] : []),
    ];

    keySets[model.name] = resolveKeySets(model, fieldsMap[model.name]);
  }

  return { fieldsMap, uniqueFields, keySets };
}

function resolveKeySets(model: DMMFModel, fieldsMap: Record<string, DMMFField>): string[][] {
  const keySets = [
    ...model.fields.filter((field) => field.isId).map((field) => [field.name]),
    ...(model.primaryKey ? [[...model.primaryKey.fields]] : []),
    ...model.fields.filter((field) => field.isUnique).map((field) => [field.name]),
    ...model.uniqueFields.map((fieldNames) => [...fieldNames]),
  ].filter((keySet) => keySet.length > 0 && keySet.every((fieldName) => fieldsMap[fieldName].isRequired));

  if (!keySets.length) {
    throw new Error(`Couldn't find primary key or other unique field with only required fields for model '${model.name}'`);
  }

  return keySets;
}

export function getTransactionClient(prismaClient: PrismaClientExtends, allOperationsArgs: AllOperationsArgs): Prisma.TransactionClient {
  const transaction = (allOperationsArgs as any).__internalParams.transaction;

  if (transaction && transaction.kind === "itx") {
    return (prismaClient as any)._createItxClient(transaction);
  }

  return prismaClient;
}

export function generateImpossibleWhere(fields: Record<string, DMMFField>, keyFields: string[]): Record<string, unknown> {
  const field = fields[keyFields[0]];

  if (field.kind === "enum") {
    return { [field.name]: { in: [] } };
  }

  switch (field.type) {
    case "Boolean":
      return { [field.name]: { equals: true, not: { equals: true } } };
    case "BigInt":
    case "Decimal":
    case "Float":
    case "Int":
      return { [field.name]: { equals: 0, not: { equals: 0 } } };
    case "String":
      return { [field.name]: { equals: "", not: { equals: "" } } };
    case "Bytes":
      const buffer = Buffer.from([]);
      return { [field.name]: { equals: buffer, not: { equals: buffer } } };
    case "DateTime":
      const date = new Date();
      return { [field.name]: { equals: date, not: { equals: date } } };
    case "Json":
      return { [field.name]: { equals: 0, not: 0 } };
    default:
      throw new Error(`Couldn't generate impossible where for field type '${field.type}'`);
  }
}

export function isFunction(value: unknown): value is Function {
  return typeof value === "function";
}

export async function resolvePermissionDefinition(
  permissionDefinition: Record<string, unknown> | ((context: unknown) => Record<string, unknown> | Promise<Record<string, unknown>>),
  context: unknown,
): Promise<Record<string, unknown>> {
  return isFunction(permissionDefinition) ? permissionDefinition(context) : permissionDefinition;
}

export function isUniqueField(fieldDef: DMMFField): boolean {
  return fieldDef.isId || fieldDef.isUnique;
}

export function mergeWhere(first: Record<string, unknown> | undefined, second: Record<string, unknown>): Record<string, unknown> {
  return first ? { AND: [first, second] } : second;
}

export function mergeWhereUnique(
  fields: Record<string, DMMFField>,
  uniqueFields: string[],
  firstUnique: Record<string, unknown>,
  second: Record<string, unknown>,
): Record<string, unknown> {
  const unique: Record<string, unknown> = {};
  const rest: Record<string, unknown> = {};

  for (const [fieldName, fieldValue] of Object.entries(firstUnique)) {
    const fieldDef = fields[fieldName];

    if (uniqueFields.includes(fieldName) || (fieldDef && isUniqueField(fieldDef))) {
      unique[fieldName] = fieldValue;
    } else {
      rest[fieldName] = fieldValue;
    }
  }

  return { ...unique, AND: [rest, second] };
}

export async function mapObjectValues<Object extends Record<string, unknown>, TransformedValue>(
  object: Object,
  iteratee: (item: ObjectEntry<Object>) => Promise<TransformedValue>,
): Promise<Record<keyof Object, TransformedValue>> {
  if (object === undefined) {
    // TODO: change types instead
    return undefined as unknown as Record<keyof Object, TransformedValue>;
  }

  const entries = Object.entries(object) as ObjectEntry<Object>[];

  const transformedEntries = await Promise.all(
    entries.map(async ([key, value]) => {
      return [key, await iteratee([key, value])];
    }),
  );

  return Object.fromEntries(transformedEntries);
}

export async function transformValue<Value, TransformedValue>(
  value: Value | Value[],
  callback: (value: Value) => Promise<TransformedValue>,
): Promise<TransformedValue | TransformedValue[]> {
  return Array.isArray(value) ? Promise.all(value.map(callback)) : callback(value);
}

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function pickByPath(value: unknown, pathExpression: string): any[] {
  const result: any[] = [];

  const traverse = (currentValue: unknown, pathSegments: string[]) => {
    if (!pathSegments.length) {
      result.push(currentValue);
      return;
    } else if (!isObject(currentValue)) {
      return;
    }

    const [currentSegment, ...restSegments] = pathSegments;

    if (currentSegment === "*" && Array.isArray(currentValue)) {
      currentValue.map((item) => traverse(item, restSegments));
    } else if (currentSegment === "*") {
      throw new Error("Wildcards are supported only for arrays");
    } else if (currentSegment in currentValue) {
      traverse(currentValue[currentSegment], restSegments);
    }
  };

  traverse(value, pathExpression.replace(/^\$\./, "").split("."));

  return result;
}

export function hasSelectedKeySet(select: Record<string, unknown>, keySets: string[][]): boolean {
  return keySets.some((keySet) => keySet.every((field) => Boolean(select[field])));
}

export function serializeKey(key: Record<string, unknown>): string {
  return JSON.stringify(key, (key, value) => (typeof value === "bigint" ? value.toString() : value));
}

export function lowerFirst(string: string): string {
  return string.charAt(0).toLowerCase() + string.slice(1);
}
