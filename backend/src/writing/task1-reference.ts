type ChartType = 'line' | 'bar' | 'pie' | 'table' | 'map' | 'process';
type ChartCell = string | number;
type BaseReference = {schemaVersion: 1; heading: string; keyFeatures?: string[]};
export type Task1Reference = BaseReference & (
  | {chartType: 'line' | 'bar' | 'pie'; unit: string; labels: string[]; series: {name: string; values: number[]}[]}
  | {chartType: 'table'; columns: {label: string; unit: string | null}[]; rows: ChartCell[][]}
  | {chartType: 'map'; beforeLabel: string; afterLabel: string; changes: {location: string; before: string | null; after: string | null}[]}
  | {chartType: 'process'; steps: string[]}
);
type ReferenceCheck = {status: 'ready'; data: Task1Reference} | {status: 'needs_review'; issues: string[]};

function object(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ?
    value as Record<string, unknown> : undefined;
}
function text(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}
function list(value: unknown): value is unknown[] {
  return Array.isArray(value) && value.length > 0;
}
function numbers(value: unknown): value is number[] {
  return list(value) && value.every(item => typeof item === 'number' && Number.isFinite(item));
}
function numericCell(value: unknown) {
  return typeof value === 'number' || (text(value) && /^[+-]?[\d,]+(?:\.\d+)?$/.test(value.trim()));
}
function chartType(type: string): ChartType | undefined {
  switch (type.trim().toLowerCase()) {
    case 'line': case 'line graph': case 'line chart': return 'line';
    case 'bar': case 'bar graph': case 'bar chart': return 'bar';
    case 'pie': case 'pie chart': return 'pie';
    case 'table': return 'table';
    case 'map': return 'map';
    case 'process': case 'diagram': case 'process diagram': return 'process';
    default: return undefined;
  }
}

export function validateTask1Reference(value: unknown, declaredType: string): ReferenceCheck {
  const data = object(value);
  const type = chartType(declaredType);
  if (!type) return {status:'needs_review', issues:['Chọn dạng Line, Bar, Pie, Table, Map hoặc Process.']};
  if (!data || data.schemaVersion !== 1) return {status:'needs_review', issues:['Cần cấu trúc có schemaVersion = 1.']};
  if (data.chartType !== type) return {status:'needs_review', issues:['chartType phải khớp với dạng đề.']};

  const issues: string[] = [];
  if (!text(data.heading)) issues.push('heading cần có tiêu đề của hình.');
  if (data.keyFeatures !== undefined && (!Array.isArray(data.keyFeatures) || !data.keyFeatures.every(text)))
    issues.push('keyFeatures phải là danh sách mô tả có căn cứ từ đề.');
  if (type === 'line' || type === 'bar' || type === 'pie') {
    if (!text(data.unit)) issues.push('unit cần ghi đơn vị đo.');
    const labels = list(data.labels) && data.labels.every(text) ? data.labels : [];
    if (!labels.length) issues.push('labels cần có nhãn cho các giá trị.');
    if (!list(data.series) || !data.series.every(item => {
      const series = object(item);
      return series && text(series.name) && numbers(series.values) && series.values.length === labels.length;
    })) issues.push('series cần có tên và đủ giá trị số tương ứng với labels.');
  } else if (type === 'table') {
    const columns = list(data.columns) ? data.columns : [];
    const rows = data.rows;
    if (!columns.length || !columns.every(item => {
      const column = object(item);
      return column && text(column.label) && (column.unit === null || text(column.unit));
    })) issues.push('columns cần có tên cột và đơn vị, dùng null cho cột nhãn.');
    if (!list(rows) || !rows.every(row => Array.isArray(row) && row.length === columns.length &&
      row.every(cell => text(cell) || (typeof cell === 'number' && Number.isFinite(cell))))) {
      issues.push('rows cần có số ô khớp với columns và giá trị hợp lệ.');
    } else if (columns.some((column, index) =>
      rows.some(row => Array.isArray(row) && numericCell(row[index])) && !text(object(column)?.unit))) {
      issues.push('Các cột có số liệu cần ghi đơn vị.');
    }
  } else if (type === 'map') {
    if (!text(data.beforeLabel) || !text(data.afterLabel)) issues.push('Map cần nhãn của hai sơ đồ.');
    if (!list(data.changes) || !data.changes.every(item => {
      const change = object(item);
      return change && text(change.location) && (text(change.before) || change.before === null) &&
        (text(change.after) || change.after === null) && (text(change.before) || text(change.after));
    })) issues.push('changes cần ghi vị trí và đặc điểm trước hoặc sau thay đổi.');
  } else if (!list(data.steps) || data.steps.length < 2 || !data.steps.every(text)) {
    issues.push('steps cần ít nhất hai mô tả theo thứ tự quy trình.');
  }
  return issues.length ? {status:'needs_review', issues} : {status:'ready', data:data as Task1Reference};
}

type StoredQuestion = {id: string; title: string; type: string; task: string; referenceData?: unknown};
const mapLocations = ['northwest', 'northeast', 'southwest', 'southeast'];
const builtInMaps = new Set(['wp-station-square-v1', 'wp-college-site-v1']);
const builtInHeadings: Record<string,string> = {
  'q2-v1': 'Share of electricity generated from renewable sources (%)',
  'q6-v1': 'Average travel time to work in three towns (minutes)',
};

export function task1Reference(question: StoredQuestion): ReferenceCheck | null {
  if (question.task !== 'Task 1') return null;
  const legacy = object(question.referenceData);
  if (!legacy || 'schemaVersion' in legacy) return validateTask1Reference(question.referenceData, question.type);
  const type = chartType(question.type);
  const base = {schemaVersion:1, chartType:type, heading:legacy.heading ?? builtInHeadings[question.id] ?? question.title};
  if (type === 'line' || type === 'bar' || type === 'pie') {
    const chart = object(legacy.data);
    const series = chart ? Object.entries(chart).map(([name, values]) => ({name,values})) :
      Array.isArray(legacy.series) ? legacy.series.map(item => {
        const entry = object(item);
        return {name:entry?.region, values:entry?.values};
      }) : undefined;
    return validateTask1Reference({...base, unit:legacy.unit, series,
      labels:legacy.labels ?? (Array.isArray(legacy.years) ? legacy.years.map(year =>
        typeof year === 'number' && Number.isFinite(year) ? String(year) : year) : undefined)}, question.type);
  }
  if (type === 'table' && Array.isArray(legacy.labels) && Array.isArray(legacy.data)) {
    const rows = legacy.data;
    const columns = legacy.labels.map((label, index) => ({
      label, unit:question.id === 'wp-rail-services-v1' ? [null, 'departures', '%'][index] :
        rows.some(row => Array.isArray(row) && numericCell(row[index])) ? legacy.unit || null : null,
    }));
    return validateTask1Reference({...base, columns, rows}, question.type);
  }
  if (type === 'map' && builtInMaps.has(question.id) && Array.isArray(legacy.labels) &&
      Array.isArray(legacy.data) && legacy.data.length === 2) {
    const [before, after] = legacy.data;
    if (Array.isArray(before) && Array.isArray(after) &&
        before.length === mapLocations.length && after.length === mapLocations.length) {
      return validateTask1Reference({...base, beforeLabel:legacy.labels[0], afterLabel:legacy.labels[1],
        changes:mapLocations.map((location, index) => ({location,before:before[index],after:after[index]}))}, question.type);
    }
  }
  if (type === 'map') return {status:'needs_review', issues:['Bổ sung vị trí từng đặc điểm theo hình gốc của Map.']};
  if (type === 'process') return validateTask1Reference({...base, steps:legacy.data}, question.type);
  return validateTask1Reference(question.referenceData, question.type);
}
