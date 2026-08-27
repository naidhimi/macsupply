# Implementation Plan: Industrial Stock Monitoring Dashboard

## Overview

Implementation of the Industrial Stock Monitoring Dashboard follows a 7-phase roadmap that extends the existing React/TypeScript codebase with enhanced machine categorization, minimum stock percentage calculations, and responsive filtering. The implementation builds incrementally from data model extensions through utility functions, component development, dashboard integration, and comprehensive testing with property-based tests for calculation correctness.

## Tasks

### Phase 1: Data Model Updates

- [x] 1. Extend Machine interface and update mockData with new properties
  - Extend `Machine` interface in `src/types/inventory.ts` with `groupCode`, `sku`, and `priority` fields
  - Update type definitions for `PriorityClassification` and `StockStatus`
  - Create utility types for stock calculations (`StockPercentage`, `MachineStockMetrics`, `SummaryStats`, `CategoryConfig`)
  - _Requirements: 5, 6, 8, 9, 13_
  - _Files: src/types/inventory.ts_

- [x] 2. Update mockData.ts with group codes, SKUs, and priorities for all 10 machines
  - Add `groupCode` to each machine: MCH-0001→RTB, MCH-0002→RTE, MCH-0003→RTE, MCH-0004→RTB, MCH-0005→RBG, MCH-0006→RTB, MCH-0007→RTC, MCH-0008→RTB, MCH-0009→RBF, MCH-0010→RSC
  - Add `sku` field to each machine (format: SKU-00001 through SKU-00010)
  - Add `priority` field (mix: PRIORITY for critical machines, BO for medium, REGULAR for others)
  - Verify all existing material data preserved
  - _Requirements: 6, 8, 9, 13, 14_
  - _Files: src/data/mockData.ts_

### Phase 2: Core Utility Functions

- [ ] 3. Implement stock calculation utilities
  - [x] 3.1 Implement `calculateStockPercentage(current: number, max: number): number`
    - Calculate percentage as (current / max) × 100, rounded to nearest integer
    - Handle edge cases (max = 0, negative values)
    - _Requirements: 7.1_

  - [ ]* 3.2 Write property test for stock percentage calculation
    - **Property 1: Stock Percentage Calculation Accuracy**
    - **Validates: Requirements 7.1**
    - Generate random (current, max) pairs, verify formula correctness

  - [x] 3.3 Implement `calculateMachineMetrics(machine: Machine): MachineStockMetrics`
    - Calculate percentage for each material in inBuilding
    - Skip materials without max value
    - Determine minimum percentage from all valid materials
    - Classify status as CRITICAL (0-20%), LOW STOCK (21-50%), or NORMAL (51-100%)
    - Return MachineStockMetrics object with all percentages and status
    - _Requirements: 7.1, 7.2, 7.5, 10.1_

  - [ ]* 3.4 Write property tests for minimum percentage and status classification
    - **Property 2: Minimum Percentage Determination**
    - **Validates: Requirements 7.2**
    - **Property 3: Stock Status Classification Correctness**
    - **Validates: Requirements 10.1**
    - Generate machines with varying material distributions, verify min equals smallest percentage and status matches thresholds

  - [-] 3.5 Implement `calculateSummary(machines: Machine[]): SummaryStats`
    - Count total machines
    - For each machine, calculate minimum percentage
    - Count machines in each status category: critical (0-20%), lowStock (21-50%), normal (51-100%)
    - Verify total = critical + lowStock + normal
    - Return SummaryStats object
    - _Requirements: 11.2, 11.3_

  - [ ]* 3.6 Write property test for summary count accuracy
    - **Property 4: Summary Counts Accuracy**
    - **Validates: Requirements 11.2, 11.3**
    - Generate various machine lists with known distributions, verify summary matches actual counts

  - [-] 3.7 Files: Create `src/utils/stockCalculations.ts`
    - _Files: src/utils/stockCalculations.ts (new)_

- [ ] 4. Implement filtering utilities
  - [x] 4.1 Implement `filterByCategory(machines: Machine[], category: CategoryConfig | null): Machine[]`
    - If category null, return all machines
    - Otherwise, return machines where groupCode is in category.groupCodes
    - Handle all four categories: Building (RTB), Curing (RTC), Material 1 (RTE, RTL), Material 2 (RBG, RBF, RSC)
    - _Requirements: 18_

  - [ ]* 4.2 Write property test for category filter correctness
    - **Property 5: Category Filter Correctness**
    - **Validates: Requirements 18**
    - For each category, verify all filtered machines have matching group codes and no others

  - [x] 4.3 Implement `filterBySearch(machines: Machine[], query: string): Machine[]`
    - Support empty query (return all)
    - Match partial machine codes (MCH-XXXX format)
    - Match partial/exact SKU values
    - Match status strings (NORMAL, LOW STOCK, CRITICAL)
    - Match priority values (PRIORITY, BO, REGULAR)
    - Use case-insensitive matching
    - _Requirements: 4.2, 4.3, 4.4, 4.5_

  - [-] 4.4 Implement `getFilteredMachines(machines: Machine[], category: CategoryConfig | null, query: string): Machine[]`
    - Apply category filter first
    - Then apply search filter to result (AND logic)
    - Return combined filtered results
    - _Requirements: 19.1_

  - [ ]* 4.5 Write property test for multi-criteria search
    - **Property 6: Multi-Criteria Search with AND Logic**
    - **Validates: Requirements 19**
    - Generate category + search combinations, verify results satisfy both conditions simultaneously

  - [-] 4.6 Files: Create `src/utils/filtering.ts`
    - _Files: src/utils/filtering.ts (new)_

- [ ] 5. Implement data validation utilities
  - [x] 5.1 Implement `validateMachine(machine: any): machine is Machine`
    - Check required fields: id, code, groupCode, inBuilding, inStorage arrays
    - Ensure arrays are valid Machine structures
    - Return type guard boolean
    - _Requirements: 7_

  - [x] 5.2 Implement `getStockStatus(percentage: number): StockStatus`
    - Return CRITICAL for 0-20
    - Return LOW STOCK for 21-50
    - Return NORMAL for 51-100
    - _Requirements: 10_

  - [-] 5.3 Files: Add to `src/utils/validation.ts` or `stockCalculations.ts`
    - _Files: src/utils/validation.ts or src/utils/stockCalculations.ts_

### Phase 3: Component Structure

- [ ] 6. Create CategoryNavigation component
  - [~] 6.1 Create new component `src/components/CategoryNavigation.tsx`
    - Accept props: categories[], activeCategory, onCategoryChange callback
    - Render horizontal tab layout with all categories
    - Include "All Machines" option (null category)
    - Highlight active category tab
    - Handle click events to call onCategoryChange
    - Apply responsive CSS classes for mobile horizontal scroll if needed
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

  - [~] 6.2 Create stylesheet `src/components/styles/CategoryNavigation.css` (or use existing pattern)
    - Horizontal flex layout
    - Tab styling with active state highlighting
    - Responsive spacing
    - _Requirements: 3_

- [ ] 7. Create MachineGrid component
  - [~] 7.1 Create new component `src/components/MachineGrid.tsx`
    - Accept props: machines[], onMachineClick callback, isEmpty boolean
    - Render responsive grid layout (3 columns desktop, 2 tablet, 1 mobile)
    - Map machines to MachineCard components
    - Pass machine and computed metrics to each card
    - _Requirements: 16_

  - [~] 7.2 Create stylesheet `src/components/styles/MachineGrid.css`
    - CSS Grid configuration with media query breakpoints
    - Desktop: 3-4 columns (auto-fill minmax 300px)
    - Tablet (768-1023px): 2 columns
    - Mobile (<768px): 1 column
    - Responsive gap spacing
    - _Requirements: 16_

- [ ] 8. Create EmptyState component
  - [~] 8.1 Create new component `src/components/common/EmptyState.tsx` or update existing
    - Accept props: hasCategory boolean, hasSearch boolean, categoryName, searchQuery
    - Display appropriate message based on active filters
    - Show "No machines found matching: [search]" if only search
    - Show "No machines in category: [category]" if only category
    - Show combined message if both filters active
    - Suggest clearing filters
    - _Requirements: 22_

  - [~] 8.2 Style EmptyState with centered layout and helpful messaging
    - _Requirements: 22_

- [ ] 9. Update MachineCard component
  - [~] 9.1 Refactor existing `src/components/cards/MachineCard.tsx` or create enhanced version
    - Accept props: machine, metrics (MachineStockMetrics), onClick callback
    - Display machine code (MCH-XXXX) as primary identifier (large, bold)
    - Display machine group code (RTB, RTC, etc.) adjacent to code
    - Display status badge with color (CRITICAL red, LOW STOCK amber, NORMAL green)
    - Display minimum stock percentage prominently (large number + %)
    - Display SKU with label
    - Display priority badge (PRIORITY, BO, REGULAR)
    - REMOVE machine name from display
    - Add click handler to trigger navigation
    - _Requirements: 5, 6, 7, 8, 9, 10, 20_

  - [~] 9.2 Create/update MachineCard stylesheet with status colors
    - Border color matches status (red/amber/green)
    - Card hover effects
    - Responsive text sizing
    - Badge styling
    - _Requirements: 10, 17_

### Phase 4: Dashboard Integration

- [ ] 10. Update Header component
  - [~] 10.1 Update `src/components/Header.tsx`
    - Change logo text to "Monitoring Stock Per Machine"
    - Remove "MacSupply" branding text
    - Keep industrial dashboard aesthetic intact
    - _Requirements: 1.1, 1.2, 1.3_

- [ ] 11. Refactor Dashboard.tsx with new state and filters
  - [~] 11.1 Update `src/pages/dashboard/Dashboard.tsx` or `src/pages/Dashboard.tsx`
    - Add state: selectedCategory, searchQuery, filteredMachines, summaryStats
    - Import and initialize machines from mockData
    - Implement useMemo for computed filteredMachines (category + search)
    - Implement useMemo for computed summaryStats
    - Create handlers: handleCategoryChange, handleSearchChange, handleMachineCardClick, handleSummaryCardClick
    - Implement responsive layout container
    - _Requirements: 3.3, 4.2, 4.4, 11.1, 18, 19, 21_

  - [~] 11.2 Integrate CategoryNavigation component
    - Pass categories array with all 4 categories
    - Pass activeCategory state
    - Pass handleCategoryChange callback
    - Position above search bar and machine grid
    - _Requirements: 3_

  - [~] 11.3 Integrate/update SearchBar component
    - Update placeholder to "Search machine or SKU..."
    - Pass searchQuery state value
    - Pass handleSearchChange callback
    - Position below category navigation
    - _Requirements: 4_

  - [~] 11.4 Integrate SummarySection component
    - Pass summaryStats computed value
    - Pass onStatusFilter callback (filters by status category)
    - Position below search, above machine grid
    - Implement summary card click filtering
    - _Requirements: 11, 21_

  - [~] 11.5 Integrate MachineGrid component
    - Pass filteredMachines array
    - Pass onMachineClick callback (navigates to detail page)
    - Pass isEmpty prop for empty state display
    - _Requirements: 16, 20_

  - [~] 11.6 Integrate EmptyState component
    - Show when filteredMachines.length === 0 AND (hasCategory OR hasSearch)
    - Pass filter information for appropriate messaging
    - _Requirements: 22_

  - [~] 11.7 Implement responsive layout CSS
    - Main container with flex column
    - Sections stacked vertically on mobile
    - Proper spacing and margins
    - _Requirements: 16_

  - [~] 11.8 Files: Update `src/pages/dashboard/Dashboard.tsx` or `src/pages/Dashboard.tsx`
    - _Files: src/pages/dashboard/Dashboard.tsx (or equivalent)_

- [ ] 12. Checkpoint - Dashboard filtering and display working
  - [~] 12.1 Verify all machines display by default
  - [~] 12.2 Verify category filters work and update summary counts
  - [~] 12.3 Verify search filters work across all criteria
  - [~] 12.4 Verify combined category + search filtering works (AND logic)
  - [~] 12.5 Verify empty state displays correctly
  - Ensure all tests pass, ask the user if questions arise.

### Phase 5: Machine Detail Page

- [ ] 13. Update MachineDetail page structure and identification
  - [~] 13.1 Update `src/pages/MachineDetail/MachineDetail.tsx`
    - Change page title from "Machine Selector" to "Machine Detail"
    - Add back button/link to return to dashboard
    - _Requirements: 12.1, 12.2_

  - [~] 13.2 Implement identification section
    - Display machine code (MCH-XXXX)
    - Display machine group code (e.g., RTB)
    - Position prominently at top
    - REMOVE machine name from display
    - _Requirements: 13.1, 13.2, 13.3_

  - [~] 13.3 Implement overview section showing:
    - Stock status badge (NORMAL/LOW STOCK/CRITICAL with color)
    - Minimum stock percentage (largest, most prominent metric)
    - SKU identifier with label
    - Priority classification badge (PRIORITY/BO/REGULAR)
    - _Requirements: 14.1, 14.2, 14.3_

  - [~] 13.4 Implement material details section
    - Display each material in inBuilding array
    - For each material show:
      - Material name
      - Current stock quantity
      - Maximum capacity
      - Stock percentage (current/max × 100)
      - Unit of measurement
    - Use consistent formatting
    - _Requirements: 15_

  - [~] 13.5 Update navigation/routing
    - Ensure machine ID parameter passes from dashboard card click
    - Preserve filter state on navigation if possible
    - _Requirements: 20_

  - [~] 13.6 Files: Update `src/pages/MachineDetail/MachineDetail.tsx`
    - _Files: src/pages/MachineDetail/MachineDetail.tsx_

### Phase 6: Styling and Responsive Design

- [ ] 14. Implement responsive CSS and media queries
  - [~] 14.1 Create or update global responsive CSS
    - Mobile breakpoint (<768px): 1 column layouts
    - Tablet breakpoint (768-1023px): 2 column layouts
    - Desktop breakpoint (≥1024px): 3-4 column layouts
    - Ensure navigation remains accessible on mobile (horizontal scroll if needed)
    - Ensure card content remains readable on all sizes
    - _Requirements: 16_

  - [~] 14.2 Update all component stylesheets with media queries
    - MachineGrid.css - Grid column changes per breakpoint
    - MachineCard.css - Font sizing responsive
    - CategoryNavigation.css - Tab sizing and spacing responsive
    - Dashboard layout - Flex stacking on mobile
    - _Requirements: 16_

  - [~] 14.3 Style status badges and cards
    - CRITICAL status: #ef4444 (red) background and border
    - LOW STOCK status: #f59e0b (amber) background and border
    - NORMAL status: #10b981 (green) background and border
    - Card borders match status color
    - Status badge styling: bold text, white, appropriate padding
    - _Requirements: 10, 17_

  - [~] 14.4 Preserve industrial dashboard aesthetic
    - Maintain existing color scheme where not specified
    - Keep card-based layout structure
    - Maintain typography hierarchy
    - Ensure spacing and padding consistency
    - _Requirements: 17_

  - [~] 14.5 Test responsive layout on multiple devices
    - Test desktop (1024px+)
    - Test tablet (768-1023px)
    - Test mobile (<768px)
    - Verify all interactive elements accessible
    - _Requirements: 16_

### Phase 7: Testing and Quality Assurance

- [ ] 15. Write unit tests for utility functions
  - [~] 15.1 Create `src/utils/__tests__/stockCalculations.test.ts`
    - Test calculateStockPercentage with valid inputs (current < max, current = max, current = 0)
    - Test edge cases (max = 0, negative values)
    - Test calculateMachineMetrics with multiple materials
    - Test minimum percentage calculation
    - Test materials without max are excluded
    - _Requirements: 7.1, 7.2, 7.5_

  - [~] 15.2 Create `src/utils/__tests__/filtering.test.ts`
    - Test filterByCategory for each category
    - Test filterBySearch with machine code, SKU, status, priority
    - Test case-insensitive matching
    - Test combined getFilteredMachines with AND logic
    - _Requirements: 18, 19_

  - [~] 15.3 Create `src/utils/__tests__/validation.test.ts`
    - Test validateMachine with valid and invalid data
    - Test getStockStatus for all ranges and boundaries
    - _Requirements: 7, 10_

- [ ] 16. Write property-based tests for correctness properties
  - [~] 16.1 Create `src/utils/__tests__/stockCalculations.property.test.ts`
    - **Property 1: Stock Percentage Calculation Accuracy**
    - Generate random (current: 0-10000, max: 1-10000) pairs
    - Verify percentage = (current / max) × 100 for all pairs
    - **Property 2: Minimum Percentage Determination**
    - Generate machines with 2-5 materials with random percentages
    - Verify min equals smallest percentage
    - Verify min ≤ all other percentages
    - **Property 3: Stock Status Classification Correctness**
    - Generate percentages across all ranges (0-20, 21-50, 51-100)
    - Include boundary values (0, 20, 21, 50, 51, 100)
    - Verify correct status classification
    - **Property 4: Summary Counts Accuracy**
    - Generate machine lists with known distributions
    - Verify summary totals match actual counts
    - Verify total = critical + lowStock + normal
    - _Requirements: 7.1, 7.2, 10.1, 11.2, 11.3_

  - [~] 16.2 Create `src/utils/__tests__/filtering.property.test.ts`
    - **Property 5: Category Filter Correctness**
    - For each category, generate machine list
    - Verify all filtered results have matching group codes
    - Verify no machines from other categories appear
    - **Property 6: Multi-Criteria Search with AND Logic**
    - Generate category + search query combinations
    - Verify results satisfy both category AND search conditions
    - **Property 7: Materials Without Maximum are Excluded**
    - Generate machines with mixed material types (some without max)
    - Verify calculation excludes max-less materials
    - Verify no errors or undefined results
    - **Property 8: Summary Updates on Filter Change**
    - Apply filters progressively
    - Verify summary recalculates correctly after each filter change
    - _Requirements: 18, 19, 7.5, 21_

- [ ] 17. Write component integration tests
  - [~] 17.1 Create `src/components/__tests__/Dashboard.integration.test.tsx`
    - Test category filter state management and update
    - Test search query state management and update
    - Test filteredMachines computed value updates correctly
    - Test summaryStats computed value updates correctly
    - Test CategoryNavigation integration with Dashboard
    - Test SearchBar integration with Dashboard
    - Test MachineGrid renders correct count of filtered machines
    - Test EmptyState displays correctly
    - Test machine card click navigates to detail page
    - Test summary card click applies status filter
    - _Requirements: 3, 4, 11, 18, 19, 20, 21, 22_

  - [~] 17.2 Create `src/components/__tests__/MachineCard.test.tsx`
    - Test machine code (MCH-XXXX) displays correctly
    - Test machine group code displays correctly
    - Test machine name does NOT appear
    - Test status badge displays and has correct color
    - Test minimum percentage displays as large number
    - Test SKU displays with label
    - Test priority badge displays correctly
    - Test onClick handler fires on click
    - _Requirements: 5, 6, 7, 8, 9, 10_

  - [~] 17.3 Create `src/components/__tests__/MachineDetail.integration.test.tsx`
    - Test page title is "Machine Detail"
    - Test machine code and group code display
    - Test machine name does NOT display
    - Test status, minimum percentage, SKU, priority in overview
    - Test all materials display with correct details
    - Test back button returns to dashboard
    - _Requirements: 12, 13, 14, 15_

- [ ] 18. Checkpoint - All unit and property tests passing
  - [~] 18.1 Run all utility function unit tests
  - [~] 18.2 Run all property-based tests with sufficient iterations
  - [~] 18.3 Run all component integration tests
  - [~] 18.4 Verify test coverage for critical paths
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 19. Write E2E tests for user workflows
  - [~] 19.1 Create E2E test: Browse all machines
    - Load dashboard
    - Verify all 10 machines display
    - Verify summary counts are accurate
    - Verify total = 10
    - _Requirements: 3, 11_

  - [~] 19.2 Create E2E test: Filter by category
    - Click Building category
    - Verify only RTB machines display (MCH-0001, 0004, 0006, 0008 = 4 machines)
    - Verify summary updates to show 4 machines
    - Click Curing category
    - Verify only RTC machines display (MCH-0007 = 1 machine)
    - Click "All Machines"
    - Verify all 10 machines display again
    - _Requirements: 3, 18_

  - [~] 19.3 Create E2E test: Search machines
    - Enter "MCH-0001" search
    - Verify only MCH-0001 displays
    - Clear search
    - Enter "SKU-00002" search
    - Verify only MCH-0002 displays (if SKU maps correctly)
    - Enter "CRITICAL" search
    - Verify machines with CRITICAL status display
    - Enter non-matching search "XYZ"
    - Verify empty state displays
    - _Requirements: 4, 19, 22_

  - [~] 19.4 Create E2E test: Combined category and search
    - Select Building category
    - Enter search "MCH-000"
    - Verify results show only Building machines matching search
    - Verify AND logic applied correctly
    - _Requirements: 19_

  - [~] 19.5 Create E2E test: Summary card click filter
    - Click "Critical (0-20%)" summary card
    - Verify only critical machines display
    - Verify summary updates
    - Click "Normal (51-100%)" summary card
    - Verify only normal machines display
    - _Requirements: 11, 21_

  - [~] 19.6 Create E2E test: Navigate to machine detail
    - Click a machine card
    - Verify MachineDetail page loads
    - Verify correct machine code and group displayed
    - Verify machine name NOT displayed
    - Verify all material details visible
    - Click back button
    - Verify returned to dashboard
    - _Requirements: 12, 13, 14, 15, 20_

- [ ] 20. Final checkpoint - All tests passing
  - [~] 20.1 Run full test suite (unit, integration, property, E2E)
  - [~] 20.2 Verify no console errors or warnings
  - [~] 20.3 Verify responsive layout works on all breakpoints
  - [~] 20.4 Verify accessibility and keyboard navigation
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional test-related sub-tasks that validate property-based correctness but are not required for core functionality
- Each task references specific requirements for full traceability to acceptance criteria
- Checkpoints ensure incremental validation and catch issues early
- Property-based tests (marked as sub-tasks with `*`) use `fast-check` or similar PBT library to generate extensive test cases
- Mock data already contains 10 machines; only extensions needed for new properties (groupCode, sku, priority)
- Category mappings are fixed: Building (RTB), Curing (RTC), Material 1 (RTE, RTL), Material 2 (RBG, RBF, RSC)
- Status colors are strict: CRITICAL #ef4444 (red), LOW STOCK #f59e0b (amber), NORMAL #10b981 (green)
- All calculations must be exact matches to specifications; property tests verify this across generated inputs
- Dashboard state management can use useState + useMemo; no Redux needed for this scope

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2"] },
    { "id": 1, "tasks": ["3.1", "4.1", "5.1"] },
    { "id": 2, "tasks": ["3.2", "3.3", "4.2", "4.3", "5.2"] },
    { "id": 3, "tasks": ["3.4", "3.5", "4.4", "4.5"] },
    { "id": 4, "tasks": ["3.6", "3.7"] },
    { "id": 5, "tasks": ["6.1", "7.1", "8.1", "9.1"] },
    { "id": 6, "tasks": ["6.2", "7.2", "8.2", "9.2"] },
    { "id": 7, "tasks": ["10.1", "11.1", "13.1"] },
    { "id": 8, "tasks": ["11.2", "11.3", "11.4", "11.5", "11.6", "13.2", "13.3"] },
    { "id": 9, "tasks": ["11.7", "13.4", "13.5"] },
    { "id": 10, "tasks": ["14.1", "14.2", "14.3", "14.4"] },
    { "id": 11, "tasks": ["15.1", "15.2", "15.3"] },
    { "id": 12, "tasks": ["16.1", "16.2"] },
    { "id": 13, "tasks": ["17.1", "17.2", "17.3"] },
    { "id": 14, "tasks": ["19.1", "19.2", "19.3", "19.4", "19.5", "19.6"] },
    { "id": 15, "tasks": ["14.5"] }
  ]
}
```
