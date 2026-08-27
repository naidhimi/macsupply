# Industrial Stock Monitoring Dashboard - Design

## Overview

The Industrial Stock Monitoring Dashboard is a React-based monitoring system that provides facility operators with real-time visibility into machine stock levels across production lines. The redesign emphasizes machine code identification, machine group categorization, and minimum stock percentage calculation to enable rapid identification of supply bottlenecks.

### Key Design Principles

1. **Code-First Identification**: Machines identified by standardized machine codes (MCH-XXXX) and group codes, not names
2. **Minimum-Based Metrics**: Focus on lowest stock percentage across all materials as the primary health indicator
3. **Rapid Scanning**: Visual hierarchy prioritizes critical information for quick assessment
4. **Responsive Industrial Design**: Maintains existing aesthetic while supporting all device sizes
5. **Flexible Filtering**: Category and search filters work independently and in combination

### Feature Scope

This design addresses 22 requirements spanning:
- Header and branding updates
- Horizontal navigation with category-based filtering
- Enhanced machine card display with codes and minimum stock metrics
- Search functionality supporting multiple criteria
- Dynamic summary statistics
- Machine detail page redesign
- Responsive layout support
- Empty state handling

---

## Architecture

### High-Level Structure

```
┌─────────────────────────────────────────────────────────┐
│                     Application                         │
│  (AuthProvider, BrowserRouter, Routes)                  │
└────────────────────────┬────────────────────────────────┘
                         │
        ┌────────────────┼────────────────┐
        │                │                │
        ▼                ▼                ▼
    Dashboard         MachineDetail      Login
    Page              Page               Page
    
    ┌──────────────────────────────────────────┐
    │           Dashboard Page                 │
    │                                          │
    │  ┌────────────────────────────────────┐ │
    │  │  Header Component                  │ │
    │  │  (Branding Update)                 │ │
    │  └────────────────────────────────────┘ │
    │                                          │
    │  ┌────────────────────────────────────┐ │
    │  │  Category Navigation               │ │
    │  │  (Building/Curing/Material1/Mat2)  │ │
    │  └────────────────────────────────────┘ │
    │                                          │
    │  ┌────────────────────────────────────┐ │
    │  │  Search Bar                        │ │
    │  │  (Multi-criteria)                  │ │
    │  └────────────────────────────────────┘ │
    │                                          │
    │  ┌────────────────────────────────────┐ │
    │  │  Summary Cards                     │ │
    │  │  (Total/Normal/Low/Critical)       │ │
    │  └────────────────────────────────────┘ │
    │                                          │
    │  ┌────────────────────────────────────┐ │
    │  │  Machine Cards Grid                │ │
    │  │  (Responsive: 3/2/1 columns)       │ │
    │  └────────────────────────────────────┘ │
    │                                          │
    └──────────────────────────────────────────┘
```

### State Management Flow

```
Dashboard State:
  ├── selectedCategory: "Building" | "Curing" | "Material1" | "Material2" | null
  ├── searchQuery: string
  ├── machines: Machine[]
  ├── filteredMachines: Machine[] (computed from category + search)
  ├── summaryStats: SummaryStats (computed from filtered machines)
  └── selectedMachineId: string | null (for detail view navigation)

Computed Values:
  ├── filteredMachines = applyFilters(machines, selectedCategory, searchQuery)
  ├── summaryStats = calculateSummary(filteredMachines)
  └── categoryGroupCodes = {
        "Building": ["RTB"],
        "Curing": ["RTC"],
        "Material 1": ["RTE", "RTL"],
        "Material 2": ["RBG", "RBF", "RSC"]
      }
```

---

## Components and Interfaces

### Data Types and Interfaces

#### Machine Model (Extended)

```typescript
interface Machine {
  id: string;                    // Unique database identifier
  code: string;                  // Machine code (MCH-XXXX)
  name: string;                  // Display name (optional, not shown in UI)
  groupCode: string;             // Category code (RTB, RTC, RTE, RTL, RBG, RBF, RSC)
  type: string;                  // Machine type/description
  status: MachineStatus;         // "running" | "stopped" | "maintenance"
  sku: string;                   // Stock Keeping Unit
  priority: PriorityClassification; // "PRIORITY" | "BO" | "REGULAR"
  inBuilding: Material[];        // Materials in machine
  inStorage: Material[];         // Materials in storage
}

type MachineStatus = "running" | "stopped" | "maintenance";
type PriorityClassification = "PRIORITY" | "BO" | "REGULAR";
type StockStatus = "NORMAL" | "LOW STOCK" | "CRITICAL";

interface Material {
  name: string;                  // Material name
  current: number;               // Current stock quantity
  max?: number;                  // Maximum capacity (optional)
  unit: string;                  // Unit of measurement (kg, L, m, pcs, %, set)
  status?: MaterialStatus;       // Material status
}

type MaterialStatus = "critical" | "low" | "normal" | "overstock";
```

#### Stock Calculation Types

```typescript
interface StockPercentage {
  materialName: string;
  percentage: number;            // (current / max) * 100
  status: StockStatus;
}

interface MachineStockMetrics {
  machineCode: string;
  machineGroupCode: string;
  minimumPercentage: number;     // Lowest percentage across all materials
  stockStatus: StockStatus;      // Derived from minimumPercentage
  allPercentages: StockPercentage[];
}

interface SummaryStats {
  total: number;
  normal: number;                // 51-100%
  lowStock: number;              // 21-50%
  critical: number;              // 0-20%
}
```

#### Category Configuration

```typescript
interface CategoryConfig {
  name: string;                  // Display name
  groupCodes: string[];          // Machine group codes in this category
  id: "building" | "curing" | "material1" | "material2";
}

const CATEGORIES: CategoryConfig[] = [
  { id: "building", name: "Building", groupCodes: ["RTB"] },
  { id: "curing", name: "Curing", groupCodes: ["RTC"] },
  { id: "material1", name: "Material 1", groupCodes: ["RTE", "RTL"] },
  { id: "material2", name: "Material 2", groupCodes: ["RBG", "RBF", "RSC"] }
];
```

### Component Hierarchy

#### Dashboard Page (`Dashboard.tsx`)

**Responsibility**: Main orchestrator component managing state and data flow

**Key Props/State**:
- `selectedCategory`: Current active category filter
- `searchQuery`: Current search input
- `filteredMachines`: Computed filtered list
- `summaryStats`: Computed summary metrics

**Child Components**:
1. `Header` - Updated branding
2. `CategoryNavigation` - Category filter tabs
3. `SearchBar` - Multi-criteria search input
4. `SummarySection` - Summary cards (Total/Normal/Low/Critical)
5. `MachineGrid` - Responsive grid of machine cards
6. `EmptyState` - Shown when no machines match filters

**Key Methods**:
- `handleCategoryChange(category)` - Filter by category
- `handleSearchChange(query)` - Update search query
- `handleMachineCardClick(machineId)` - Navigate to detail page
- `handleSummaryCardClick(status)` - Filter by status category

#### Header Component (Updated `Header.tsx`)

**Changes**:
- Update logo text to "Monitoring Stock Per Machine"
- Remove "MacSupply" branding text
- Keep industrial dashboard aesthetic

**Key Props**:
- `title`: "Monitoring Stock Per Machine" (hardcoded)

#### CategoryNavigation Component (New)

**Responsibility**: Display and manage category filter tabs

**Props**:
```typescript
interface CategoryNavigationProps {
  categories: CategoryConfig[];
  activeCategory: CategoryConfig | null;
  onCategoryChange: (category: CategoryConfig | null) => void;
}
```

**Features**:
- Horizontal tab layout
- Active tab highlighting
- "All Machines" option (null category)
- Clickable tabs trigger filter

#### SearchBar Component (Enhanced `SearchBar.tsx`)

**Changes**:
- Update placeholder to "Search machine or SKU..."
- Support multiple search criteria

**Props**:
```typescript
interface SearchBarProps {
  placeholder?: string;
  value: string;
  onChange: (query: string) => void;
}
```

**Supported Search Criteria**:
- Machine code (MCH-XXXX, partial match)
- SKU (exact or partial)
- Status (NORMAL, LOW STOCK, CRITICAL)
- Priority (PRIORITY, BO, REGULAR)

#### MachineCard Component (Redesigned)

**Responsibility**: Display machine summary with code-first identification

**Props**:
```typescript
interface MachineCardProps {
  machine: Machine;
  metrics: MachineStockMetrics;
  onClick: () => void;
}
```

**Display Order**:
1. Machine Code (MCH-XXXX) - Large, primary
2. Machine Group Code (RTB, RTC, etc.) - Smaller, secondary
3. Status Badge (NORMAL/LOW STOCK/CRITICAL) - Color-coded
4. Minimum Stock Percentage - Prominent large number with %
5. SKU - Labeled, readable
6. Priority Badge (PRIORITY/BO/REGULAR) - Visual distinction

**Visual Design**:
- Rounded corners
- White background
- Status-colored border/accent
- Clean typography hierarchy
- Responsive sizing for mobile/tablet/desktop

#### SummarySection Component (Enhanced)

**Responsibility**: Display summary statistics that update with filters

**Props**:
```typescript
interface SummarySectionProps {
  stats: SummaryStats;
  onStatusFilter: (status: StockStatus | null) => void;
}
```

**Summary Cards**:
1. Total Machines - Count of all visible machines
2. Normal (51-100%) - Green card
3. Low Stock (21-50%) - Amber card
4. Critical (0-20%) - Red card

**Features**:
- Click to filter by status
- Dynamic count updates based on filters
- Color-coded backgrounds matching status

#### MachineGrid Component (New)

**Responsibility**: Responsive grid layout for machine cards

**Props**:
```typescript
interface MachineGridProps {
  machines: Machine[];
  onMachineClick: (machineId: string) => void;
  isEmpty: boolean;
}
```

**Responsive Breakpoints**:
- Desktop (≥1024px): 3-4 columns
- Tablet (768-1023px): 2 columns
- Mobile (<768px): 1 column

#### MachineDetail Page (`MachineDetail.tsx` - Redesigned)

**Responsibility**: Display comprehensive machine information

**Key Components**:
1. Back button - Return to dashboard
2. Page title - "Machine Detail" (updated)
3. Machine identification section:
   - Machine Code (MCH-XXXX)
   - Machine Group Code
   - (NOT machine name)
4. Overview section:
   - Status badge (NORMAL/LOW STOCK/CRITICAL)
   - Minimum Stock Percentage
   - SKU
   - Priority Classification
5. Material details section:
   - Per-material stock levels
   - Current vs. Maximum
   - Percentage calculations
   - Unit of measurement

**Layout**:
```
┌─────────────────────────────────────┐
│ ← Back to All Machines              │
│                                     │
│ Machine Detail                      │
│                                     │
│ Machine Code: MCH-0001 | Group: RTB │
│                                     │
│ Status: NORMAL (85%)               │
│ SKU: SKU-12345                     │
│ Priority: PRIORITY                │
│                                     │
│ ─── Material Details ───           │
│ Material 1                          │
│   Current: 2550 kg / Max: 3000 kg   │
│   Status: Normal (85%)              │
│ Material 2                          │
│   Current: 930 kg / Max: 800 kg     │
│   Status: Overstock (116%)          │
│                                     │
└─────────────────────────────────────┘
```

---

## Data Models

### Mock Data Structure (Updated)

Current `mockData.ts` needs extensions for new properties:

```typescript
interface Machine {
  id: string;
  code: string;                    // E.g., "MCH-0001"
  groupCode: string;               // E.g., "RTB" (NEW)
  name: string;
  type: string;
  status: MachineStatus;
  sku: string;                     // E.g., "SKU-00001" (NEW)
  priority: PriorityClassification; // E.g., "PRIORITY" (NEW)
  inBuilding: Material[];
  inStorage: Material[];
}
```

**Mapping from Current Code to Group Code**:
- MCH-0001 (Banbury Mixer) → RTB
- MCH-0002 (Tread Extruder) → RTE
- MCH-0003 (Sidewall Extruder) → RTE
- MCH-0004 (Calender Machine) → RTB
- MCH-0005 (Bead Winding) → RBG
- MCH-0006 (Tire Building) → RTB
- MCH-0007 (Curing Press) → RTC
- MCH-0008 (Final Inspection) → RTB
- MCH-0009 (Packaging Machine) → RBF
- MCH-0010 (Warehouse Robot) → RSC

### Stock Calculation Logic

#### Minimum Stock Percentage Calculation

```
Algorithm: calculateMachineMetrics(machine: Machine) → MachineStockMetrics

1. For each material in machine.inBuilding:
   a. If material.max is defined:
      - percentage = (material.current / material.max) × 100
      - Add to percentageArray
   b. Else:
      - Skip this material (no max defined)

2. minimumPercentage = MIN(percentageArray)
   
3. Determine stockStatus based on minimumPercentage:
   - If minimumPercentage ≤ 20: "CRITICAL"
   - If 21 ≤ minimumPercentage ≤ 50: "LOW STOCK"
   - If minimumPercentage > 50: "NORMAL"

4. Return MachineStockMetrics {
     minimumPercentage,
     stockStatus,
     allPercentages: [...]
   }
```

#### Summary Statistics Calculation

```
Algorithm: calculateSummary(filteredMachines: Machine[]) → SummaryStats

1. Initialize counts:
   total = 0
   normal = 0     // 51-100%
   lowStock = 0   // 21-50%
   critical = 0   // 0-20%

2. For each machine in filteredMachines:
   a. Calculate minimumPercentage using calculateMachineMetrics()
   b. Increment total
   c. Based on minimumPercentage:
      - If ≤ 20: critical++
      - Else if ≤ 50: lowStock++
      - Else: normal++

3. Return SummaryStats { total, normal, lowStock, critical }
```

---

## Filtering and Search Logic

### Category Filter Logic

```
Algorithm: filterByCategory(machines: Machine[], category: CategoryConfig | null) → Machine[]

If category is null:
  Return all machines

Else:
  Return machines where machine.groupCode IN category.groupCodes
```

**Category Mappings**:
- Building: ["RTB"]
- Curing: ["RTC"]
- Material 1: ["RTE", "RTL"]
- Material 2: ["RBG", "RBF", "RSC"]

### Search Filter Logic

```
Algorithm: filterBySearch(machines: Machine[], query: string) → Machine[]

If query is empty:
  Return all machines

Else:
  queryLower = query.toLowerCase()
  
  Return machines where ANY of:
    1. machine.code.toLowerCase().includes(queryLower)
    2. machine.sku.toLowerCase().includes(queryLower)
    3. machine.priority.toLowerCase().includes(queryLower)
    4. getStatusString(machine).toLowerCase().includes(queryLower)
       // getStatusString returns "NORMAL" | "LOW STOCK" | "CRITICAL"

Helper: getStatusString(machine: Machine) → string
  metrics = calculateMachineMetrics(machine)
  return metrics.stockStatus
```

### Combined Filtering

```
Algorithm: getFilteredMachines(
  machines: Machine[],
  category: CategoryConfig | null,
  searchQuery: string
) → Machine[]

Step 1: Apply category filter
  afterCategoryFilter = filterByCategory(machines, category)

Step 2: Apply search filter to result
  afterSearchFilter = filterBySearch(afterCategoryFilter, searchQuery)

Return afterSearchFilter
```

### Empty State Detection

```
Algorithm: shouldShowEmptyState(filteredMachines: Machine[], hasFilters: boolean) → boolean

Return: filteredMachines.length === 0 AND hasFilters

Display Message:
- If only search query: "No machines found matching: [query]"
- If only category: "No machines in category: [categoryName]"
- If both: "No machines match: [categoryName] + [query]"
- Suggestion: "Try clearing filters or modifying your search"
```

---

## Responsive Layout Specifications

### Breakpoints

- **Mobile**: < 768px (1 column)
- **Tablet**: 768px - 1023px (2 columns)
- **Desktop**: ≥ 1024px (3-4 columns)

### CSS Grid Configuration

```css
/* Mobile */
@media (max-width: 767px) {
  .machine-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
}

/* Tablet */
@media (min-width: 768px) and (max-width: 1023px) {
  .machine-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1.5rem;
  }
}

/* Desktop */
@media (min-width: 1024px) {
  .machine-grid {
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 2rem;
  }
}
```

### Navigation Bar Responsiveness

- **Desktop**: Full horizontal display, all tabs visible
- **Tablet**: Horizontal scrollable if needed
- **Mobile**: Horizontal scrollable with overflow

### Card Content Responsiveness

- **Mobile**: Single column layout, stacked information
- **Tablet/Desktop**: Side-by-side key metrics

---

## Visual Design Specifications

### Color Scheme

```
Status Colors (from requirements):
- CRITICAL: #ef4444 (Red)
- LOW STOCK: #f59e0b (Amber)
- NORMAL: #10b981 (Green)

Backgrounds:
- Card background: White (#ffffff)
- Page background: Light gray (#f3f4f6)
- Borders: Light gray (#e5e7eb)

Text:
- Primary text: Dark gray (#111827)
- Secondary text: Medium gray (#6b7280)
- Labels: Medium gray (#6b7280)
```

### Typography

- **Page title**: 24-32px, bold, dark gray
- **Card title (Machine Code)**: 18-24px, semibold, dark gray
- **Card subtitle (Group Code)**: 14-16px, regular, medium gray
- **Metric numbers**: 20-28px, bold, dark gray
- **Labels**: 12-14px, regular, medium gray
- **Badge text**: 12-14px, semibold, white

### Card Styling

```
Machine Card:
- Border radius: 8px
- Border: 2px solid (status color)
- Background: White
- Padding: 1.5rem
- Box shadow: 0 1px 3px rgba(0,0,0,0.1)
- Hover effect: Slight elevation (shadow increase)
- Transition: All properties 200ms ease

Status Badge:
- Border radius: 4px
- Padding: 0.5rem 1rem
- Font weight: semibold
- Font size: 12-14px
- Background: Status color
- Text color: White
- Display: Inline-block

Priority Badge:
- Border radius: 4px
- Padding: 0.4rem 0.8rem
- Font size: 11-13px
- Border: 1px solid
- Background: Light (status-dependent)
- Text color: Dark (status-dependent)
```

### Summary Cards

```
Summary Card:
- Border radius: 8px
- Background: Light (status-dependent opacity)
- Border: 1px solid (status color)
- Padding: 1rem
- Cursor: pointer
- Hover: Background opacity increase

Summary Number:
- Font size: 28-32px
- Font weight: bold
- Color: Status color

Summary Label:
- Font size: 14px
- Font weight: regular
- Color: Medium gray
```

---

## State Management and Data Flow

### Dashboard Component State

```typescript
const [selectedCategory, setSelectedCategory] = useState<CategoryConfig | null>(null);
const [searchQuery, setSearchQuery] = useState<string>("");
const [machines, setMachines] = useState<Machine[]>(mockData.machines);

// Computed/Derived state
const filteredMachines = useMemo(() => 
  getFilteredMachines(machines, selectedCategory, searchQuery),
  [machines, selectedCategory, searchQuery]
);

const summaryStats = useMemo(() =>
  calculateSummary(filteredMachines),
  [filteredMachines]
);
```

### Data Flow Diagram

```
User Input
  │
  ├─ Category Tab Click ──→ setSelectedCategory()
  ├─ Search Input ────────→ setSearchQuery()
  └─ Machine Card Click ──→ navigate("/machine/:id")
                                    │
                                    ▼
                         filterMachines() [computed]
                                    │
                                    ▼
                         calculateSummary() [computed]
                                    │
                                    ▼
                         Re-render Dashboard UI
                            (Cards, Summary, Empty State)
```

---

## Error Handling

### Data Validation

```typescript
// Validate machine data
function validateMachine(machine: any): machine is Machine {
  return (
    machine.id &&
    machine.code &&
    machine.groupCode &&
    Array.isArray(machine.inBuilding) &&
    Array.isArray(machine.inStorage)
  );
}

// Validate stock calculation
function validateMaterialMetrics(material: Material): boolean {
  return (
    material.name &&
    material.current >= 0 &&
    (!material.max || material.max > 0) &&
    material.unit
  );
}
```

### Error States

1. **Invalid machine data**: Show empty state with "Unable to load machines"
2. **Missing stock data**: Display message "Stock data unavailable"
3. **Navigation error**: Fallback to dashboard on invalid machine ID
4. **Search with no results**: Show empty state with search guidance

### Empty State Messaging

```typescript
const getEmptyStateMessage = (
  hasCategory: boolean,
  hasSearch: boolean,
  categoryName?: string
) => {
  if (hasCategory && hasSearch) {
    return `No machines found in ${categoryName} matching "${searchQuery}"`;
  } else if (hasCategory) {
    return `No machines found in category: ${categoryName}`;
  } else if (hasSearch) {
    return `No machines found matching: "${searchQuery}"`;
  }
  return "No machines available";
};
```

---

## Testing Strategy

### Overview

The Industrial Stock Monitoring Dashboard requires a dual-testing approach:
- **Unit tests** for business logic (calculations, filtering, state management)
- **Integration tests** for component interactions and rendering
- **E2E tests** for full user workflows
- **Property-based tests** for calculation correctness

### Categories of Tests

#### 1. Utility Function Tests (Unit)

**Stock Calculation Utilities**:
- `calculateMachineMetrics()` - Minimum percentage calculation
- `calculateSummary()` - Summary statistics
- `getStockStatus()` - Status determination from percentage
- `filterByCategory()` - Category filtering
- `filterBySearch()` - Search filtering
- `validateMachine()` - Data validation

**Test Requirements**:
- Minimum 80% code coverage
- Edge cases: empty arrays, undefined values, boundary percentages (20%, 50%)
- Property-based tests for calculation invariants

#### 2. Component Tests (Integration)

**Dashboard Component**:
- Category filter state management
- Search query state management
- Summary statistics update on filter change
- Machine grid rendering with correct count
- Empty state display logic
- Navigation to detail page

**Test Approach**:
- Mock data with known values
- Test state transitions
- Verify computed values update correctly
- Simulate user interactions

**MachineCard Component**:
- Correct data display (code, group, SKU, priority)
- Status badge color mapping
- Minimum percentage display
- Click handler invocation
- Responsive rendering

**MachineDetail Component**:
- Page title displays "Machine Detail"
- Machine identification (code + group, no name)
- Overview section completeness
- Material details accuracy
- Back navigation

#### 3. Integration Tests

**Filter Combination Tests**:
- Category + Search with AND logic
- Empty state with various filter combinations
- Summary updates with filters applied
- Machine count accuracy

**Navigation Tests**:
- Dashboard → Machine Detail routing
- Parameter passing (machine ID)
- Back button return to dashboard
- Previous filters preserved after navigation

#### 4. E2E Tests (User Workflows)

**Workflow 1: Browse All Machines**
1. Load dashboard
2. Verify all machines displayed
3. Verify summary counts accurate
4. Click category tab
5. Verify filtered display

**Workflow 2: Search Machines**
1. Enter search query
2. Verify search results
3. Verify summary updates
4. Clear search
5. Verify all machines restored

**Workflow 3: View Machine Details**
1. Click machine card
2. Verify detail page loads
3. Verify machine code/group displayed
4. Verify material details shown
5. Click back button
6. Verify returned to dashboard

### Testing Tools

**Recommended Stack**:
- **Unit/Integration**: Vitest or Jest
- **Component**: React Testing Library
- **E2E**: Playwright or Cypress
- **Property-Based**: fast-check

### Property-Based Testing

Property-based tests verify universal correctness properties across many generated inputs. Before implementing, we need to analyze acceptance criteria for testability.

---

## Correctness Properties Analysis (Prework)

Acceptance Criteria Testing Prework

### Requirement 1: Header Branding
1.1. WHEN dashboard loads, header displays "Monitoring Stock Per Machine"
  Thoughts: Testing specific UI text output, not behavior across inputs. Static requirement.
  Testable: yes - example

1.2. Header removes "MacSupply" branding text
  Thoughts: Testing that specific text is not rendered. UI absence test.
  Testable: yes - example

1.3. Header maintains industrial aesthetic
  Thoughts: Design/style goal, not computable property.
  Testable: no

### Requirement 2: Remove Legacy Title Components
2.1-2.4. Remove "Machine Monitoring" heading, "LIVE" badge, subtitle
  Thoughts: DOM element removal tests. Specific UI expectations, not universal properties.
  Testable: yes - example

### Requirement 3: Category Navigation
3.1. Navigation displays horizontally
  Thoughts: Specific layout requirement.
  Testable: yes - example

3.2. Category tabs present
  Thoughts: Testing specific UI elements exist.
  Testable: yes - example

3.3. WHEN category tab clicked, filter to that category
  Thoughts: Universal rule - for ANY category selected, displayed machines should all be from that category. Can generate random machines and verify all shown are from selected category.
  Testable: yes - property

3.4. Tab highlight indicates active
  Thoughts: Specific UI styling test.
  Testable: yes - example

3.5. No category shows all machines
  Thoughts: Universal rule - when no category selected, ALL machines should display. Verify for any machine dataset.
  Testable: yes - property

### Requirement 4: Search Bar
4.1. Placeholder text
  Thoughts: Specific text assertion.
  Testable: yes - example

4.2-4.5. Search matches code, SKU, status, priority
  Thoughts: Universal rules - for any search query, results should only contain matching machines. Testable across generated inputs.
  Testable: yes - property

4.6. Empty search results show empty state
  Thoughts: Universal rule - whenever search returns no matches, empty state displays.
  Testable: yes - property

### Requirement 7: Minimum Stock Percentage
7.1. Calculate percentage for each material: (current / max) × 100
  Thoughts: Mathematical formula holding for all materials. Test with random (current, max) pairs.
  Testable: yes - property

7.2. Minimum percentage = MIN of all percentages
  Thoughts: Universal rule - minimum should be smallest value from all material percentages. Testable across any machine.
  Testable: yes - property

7.5. Skip materials without max
  Thoughts: Universal rule - materials without max should not participate in calculation, should not cause errors.
  Testable: yes - property

### Requirement 10: Stock Status
10.1. Status classification: 0-20%=CRITICAL, 21-50%=LOW STOCK, 51-100%=NORMAL
  Thoughts: Universal classification rule. For any percentage, should produce correct status.
  Testable: yes - property

### Requirement 11: Summary Section
11.2. Summary counts use minimum percentage
  Thoughts: Universal rule - summary should count machines by their minimum percentage category.
  Testable: yes - property

11.3-11.4. Summary updates on filters
  Thoughts: Universal rule - when filters change, summary should reflect new filtered machine set.
  Testable: yes - property

### Requirement 18: Filter by Category
18.1-18.7. Category filters show only machines with specific group codes
  Thoughts: Universal rule - for each category, displayed machines must have correct group codes. Testable for any machine set.
  Testable: yes - property

### Requirement 19: Multi-Criteria Search
19.1-19.6. AND logic combining category and search
  Thoughts: Universal rule - results must satisfy both category AND search criteria. Testable with many combinations.
  Testable: yes - property

### Requirement 22: Empty State Display
22.1-22.3. Show message and guidance
  Thoughts: Universal rule - whenever filters produce zero results, should show empty state.
  Testable: yes - property

### Summary: Identified Testable Properties

**PROPERTY-Based Tests**:
1. Stock percentage calculation correctness (Req 7)
2. Stock status classification thresholds (Req 10)
3. Minimum percentage determination (Req 7)
4. Summary count accuracy (Req 11)
5. Category filtering by group code (Req 18)
6. Multi-criteria search with AND logic (Req 19)
7. Dynamic summary updates on filters (Req 21)
8. Empty state presence when no matches (Req 4, 19, 22)
9. Materials without max excluded from calculation (Req 7)

**EXAMPLE-Based Tests**: UI display, navigation, component rendering
**NOT Testable**: Visual aesthetic subjective qualities

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Stock Percentage Calculation Accuracy

**For any** machine with materials that have defined maximum stock values, the percentage calculation for each material SHALL be exactly equal to (current_stock / maximum_stock) × 100, rounded to nearest integer.

**Validates: Requirement 7.1**

**Test Strategy**: Generate random machines with materials (current: 0-10000, max: 1-10000), verify each percentage calculation matches the formula exactly.

### Property 2: Minimum Percentage Determination

**For any** machine with multiple materials having defined maximums, the minimum stock percentage of the machine SHALL be less than or equal to every individual material percentage, and SHALL equal at least one material percentage.

**Validates: Requirement 7.2**

**Test Strategy**: Generate machines with 2-5 materials with varying percentages, verify min equals the smallest value and is ≤ all others.

### Property 3: Stock Status Classification Correctness

**For any** minimum percentage value, the stock status classification SHALL be:
- CRITICAL when percentage is in range [0, 20]
- LOW STOCK when percentage is in range [21, 50]
- NORMAL when percentage is in range [51, 100]

**Validates: Requirement 10.1**

**Test Strategy**: Generate percentages across all ranges and boundary values (0, 20, 21, 50, 51, 100), verify correct classification.

### Property 4: Summary Counts Accuracy

**For any** list of filtered machines, the summary statistics counts SHALL be accurate:
- total = count of all filtered machines
- critical = count of machines with minimum percentage in [0, 20]
- lowStock = count of machines with minimum percentage in [21, 50]
- normal = count of machines with minimum percentage in [51, 100]
- total = critical + lowStock + normal

**Validates: Requirement 11.2, 11.3**

**Test Strategy**: Generate various machine lists with known status distributions, verify summary totals match computed counts and sum correctly.

### Property 5: Category Filter Correctness

**For any** selected category, the filtered machine list SHALL contain only machines whose groupCode is in the category's groupCodes array, and SHALL NOT contain machines outside that category.

**Validates: Requirement 18**

**Test Strategy**: For each category (Building, Curing, Material 1, Material 2), generate machine lists and verify filtered results contain only matching group codes.

### Property 6: Multi-Criteria Search with AND Logic

**For any** combination of selected category and search query, the resulting filtered machines SHALL satisfy:
1. If category is selected: machine groupCode must be in category's codes
2. If search query exists: machine must match search criteria (code/SKU/status/priority)
3. Both conditions apply (AND logic)

**Validates: Requirement 19**

**Test Strategy**: Generate category + search combinations, verify results satisfy both filters simultaneously.

### Property 7: Materials Without Maximum are Excluded

**For any** machine containing materials without defined maximum values, those materials SHALL NOT participate in minimum percentage calculation, and SHALL NOT cause errors or undefined results.

**Validates: Requirement 7.5**

**Test Strategy**: Generate machines with mix of materials (some with max, some without), verify calculation excludes materials without max and returns valid result.

### Property 8: Summary Updates on Filter Change

**For any** filter change (category selection or search query update), the summary statistics SHALL immediately recalculate and reflect only the new filtered machine list, matching the result of calculateSummary(filteredMachines).

**Validates: Requirement 21**

**Test Strategy**: Apply filters and verify summary updates match newly filtered machine count by status.

---

## Implementation Roadmap

### Phase 1: Data Model Updates
1. Extend `Machine` interface with `groupCode`, `sku`, `priority`
2. Update `mockData.ts` with new properties for all 10 machines
3. Create utility types for calculations

### Phase 2: Core Utilities
1. Implement `calculateMachineMetrics()` function
2. Implement `calculateSummary()` function
3. Implement filtering functions
4. Implement search logic

### Phase 3: Component Structure
1. Create `CategoryNavigation` component
2. Create `MachineGrid` component
3. Create `SummarySection` component
4. Create `EmptyState` component

### Phase 4: Dashboard Integration
1. Refactor existing `Dashboard.tsx`
2. Integrate category navigation
3. Implement filter state management
4. Wire summary cards

### Phase 5: Machine Detail Page
1. Update `MachineDetail.tsx` title
2. Redesign identification section
3. Update material display
4. Add overview section

### Phase 6: Styling and Responsive
1. Create responsive CSS classes
2. Implement media queries
3. Style status badges and cards
4. Test on multiple devices

### Phase 7: Testing
1. Write unit tests for utilities
2. Write component integration tests
3. Write property-based tests
4. Write E2E tests

---

## Future Considerations

1. **Real-time Updates**: Current design uses static mock data; real-time updates would require WebSocket/polling
2. **Pagination**: For large machine counts (100+), pagination or infinite scroll might be needed
3. **Advanced Filtering**: Time-based filters (recent changes, trend analysis)
4. **Export Functionality**: CSV/PDF export of filtered results
5. **Alerting System**: Notifications for critical status changes
6. **Historical Trends**: Track stock levels over time
7. **Machine Configuration**: Admin interface to update machine group codes and priorities

