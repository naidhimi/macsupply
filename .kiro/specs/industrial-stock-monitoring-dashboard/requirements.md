# Industrial Stock Monitoring Dashboard - Requirements

## Introduction

The MacSupply Machine Monitoring Dashboard is being redesigned as an **Industrial Stock Monitoring Dashboard** with enhanced focus on machine categorization, minimum stock percentages, and fast visual scanning. The redesign restructures the information hierarchy to prioritize machine codes, machine group categories, and the critical lowest stock percentage metric across all materials, enabling operators to quickly identify bottlenecks in production material supply.

## Glossary

- **Machine Code (MCH-XXXX)**: Unique identifier for each production machine (e.g., MCH-0001)
- **Machine Group Code**: Category identifier grouping related machines (RTB, RTC, RTE, RTL, RBG, RBF, RSC)
- **Building**: Physical location where machines are deployed
- **Curing**: Category for curing-related machines
- **Material 1**: Category for machines processing first material type
- **Material 2**: Category for machines processing second material type
- **Stock Percentage**: Calculated as (Current Stock / Maximum Stock) × 100 for individual materials
- **Minimum Stock Percentage**: The lowest stock percentage among all materials for a given machine
- **Maximum Stock**: Maximum capacity threshold for a material in a machine
- **Current Stock**: Current inventory level of a material in a machine
- **SKU**: Stock Keeping Unit; unique identifier for material items
- **Priority Classification**: Business priority level of material (PRIORITY, BO, REGULAR)
- **Stock Status**: Health indicator based on minimum stock percentage (NORMAL, LOW STOCK, CRITICAL)
- **NORMAL**: Stock level between 51-100%
- **LOW STOCK**: Stock level between 21-50%
- **CRITICAL**: Stock level between 0-20%
- **Machine Detail Page**: Detailed view showing comprehensive information for a selected machine

## Requirements

### Requirement 1: Update Application Header and Branding

**User Story:** As a facility operator, I want to see clear identification of the monitoring system, so that I immediately understand the dashboard purpose.

#### Acceptance Criteria

1. WHEN the dashboard loads, THE Header SHALL display "Monitoring Stock Per Machine" as the primary logo text
2. THE Header SHALL remove the "MacSupply" branding text from the current title section
3. THE Header SHALL maintain the industrial dashboard aesthetic and layout structure

---

### Requirement 2: Remove Legacy Title Section Components

**User Story:** As an operator, I want a cleaner dashboard view without redundant title information, so that I can focus on critical data.

#### Acceptance Criteria

1. WHEN the dashboard renders, THE Title_Section SHALL remove the "Machine Monitoring" heading
2. THE Title_Section SHALL remove the "LIVE" status badge
3. THE Title_Section SHALL remove the subtitle text "Monitor material stock status across all production machines"
4. THE Information_Hierarchy SHALL reorganize to prioritize the navigation and search elements

---

### Requirement 3: Add Horizontal Navigation Bar with Machine Categories

**User Story:** As an operator, I want to filter machines by production category, so that I can focus on specific production lines.

#### Acceptance Criteria

1. WHEN the dashboard loads, THE Navigation_Bar SHALL display horizontally above the machine cards grid
2. THE Navigation_Bar SHALL include the following category tabs:
   - Building → machines: RTB
   - Curing → machines: RTC
   - Material 1 → machines: RTE, RTL
   - Material 2 → machines: RBG, RBF, RSC
3. WHEN a category tab is clicked, THE Machine_Display SHALL filter to show only machines from that category
4. WHEN a category is selected, THE Tab_Indicator SHALL visually highlight the active category
5. IF no category is selected, THE Dashboard SHALL display all machines across all categories by default

---

### Requirement 4: Update Search Bar Functionality and Placeholder

**User Story:** As an operator, I want flexible search capabilities across multiple machine identifiers, so that I can quickly locate specific machines or materials.

#### Acceptance Criteria

1. WHEN the search bar is visible, THE Placeholder_Text SHALL display "Search machine or SKU..."
2. WHEN a search query is entered, THE Search_Function SHALL match against machine code (MCH-XXXX format)
3. WHEN a search query is entered, THE Search_Function SHALL match against SKU identifiers
4. WHEN a search query is entered, THE Search_Function SHALL match against stock status values (NORMAL, LOW STOCK, CRITICAL)
5. WHEN a search query is entered, THE Search_Function SHALL match against priority classifications (PRIORITY, BO, REGULAR)
6. WHEN search results are empty, THE Dashboard SHALL display an empty state message

---

### Requirement 5: Redesign Machine Cards - Display Machine Code as Primary Identity

**User Story:** As an operator, I want to identify machines by their code rather than names, so that I can follow standardized identification procedures.

#### Acceptance Criteria

1. WHEN a machine card renders, THE Card_Display SHALL show the machine code (MCH-XXXX) as the primary identifier
2. THE Card_Display SHALL remove the machine name (e.g., "Banbury Mixer 01") from the card display
3. THE Card_Display SHALL position the machine code prominently at the top of the card
4. WHEN a machine card is displayed, THE Visual_Hierarchy SHALL emphasize the machine code as the primary identifier

---

### Requirement 6: Redesign Machine Cards - Display Machine Group Code

**User Story:** As an operator, I want to see which category group each machine belongs to, so that I can verify category assignments quickly.

#### Acceptance Criteria

1. WHEN a machine card renders, THE Card_Display SHALL display the machine group code (e.g., RTB, RTC, RTE, RTL, RBG, RBF, RSC)
2. THE Group_Code SHALL appear adjacent to the machine code for quick reference
3. THE Group_Code_Display SHALL clearly distinguish it from the machine code (e.g., through different styling)

---

### Requirement 7: Calculate and Display Minimum Stock Percentage

**User Story:** As an operator, I want to see the most critical stock level for each machine, so that I can prioritize resupply efforts.

#### Acceptance Criteria

1. WHEN a machine card renders, THE Stock_Calculation SHALL compute the stock percentage for each material: (Current_Stock / Maximum_Stock) × 100
2. THE Stock_Display SHALL determine the Minimum_Stock_Percentage as the lowest percentage among all materials for that machine
3. WHEN the card displays stock information, THE Prominent_Metric SHALL show only the Minimum_Stock_Percentage (not the average or individual percentages)
4. THE Minimum_Stock_Percentage SHALL be prominently displayed on the machine card (e.g., as a large percentage number)
5. WHERE a material has no maximum stock value, THE Calculation SHALL skip that material in the minimum determination

---

### Requirement 8: Display SKU on Machine Cards

**User Story:** As an operator, I want to see the SKU for tracking material items, so that I can correlate inventory with procurement records.

#### Acceptance Criteria

1. WHEN a machine card renders, THE Card_Display SHALL show the SKU identifier
2. THE SKU SHALL be clearly labeled and positioned for easy reference
3. THE SKU_Display SHALL support searching and filtering operations (per Requirement 4)

---

### Requirement 9: Display Priority Classification on Machine Cards

**User Story:** As an operator, I want to see material priority classifications, so that I can prioritize critical versus regular materials.

#### Acceptance Criteria

1. WHEN a machine card renders, THE Card_Display SHALL show the Priority_Classification as PRIORITY, BO, or REGULAR
2. THE Priority_Badge SHALL use distinct visual styling to differentiate between classifications
3. THE Priority_Classification SHALL be visible at a glance on the machine card

---

### Requirement 10: Calculate and Display Stock Status Based on Minimum Percentage

**User Story:** As an operator, I want a clear health indicator for each machine's material supply, so that I can quickly identify critical situations.

#### Acceptance Criteria

1. WHEN a machine's Minimum_Stock_Percentage is calculated, THE Status_Determination SHALL classify as:
   - 0-20% = CRITICAL
   - 21-50% = LOW STOCK
   - 51-100% = NORMAL
2. WHEN a machine card renders, THE Status_Badge SHALL display the calculated stock status
3. THE Status_Badge SHALL use color coding to indicate status:
   - CRITICAL = Red (#ef4444)
   - LOW STOCK = Amber (#f59e0b)
   - NORMAL = Green (#10b981)
4. WHEN status changes, THE Card_Display SHALL update the status badge dynamically

---

### Requirement 11: Update Summary Section with Minimum-Based Counts

**User Story:** As a facility manager, I want to see summary statistics based on critical metrics, so that I can understand fleet health at a glance.

#### Acceptance Criteria

1. WHEN the dashboard renders, THE Summary_Section SHALL display the following metrics:
   - Total Machines: Count of all machines
   - Normal (51-100%): Count of machines with Minimum_Stock_Percentage between 51-100%
   - Low Stock (21-50%): Count of machines with Minimum_Stock_Percentage between 21-50%
   - Critical (0-20%): Count of machines with Minimum_Stock_Percentage between 0-20%
2. THE Summary_Counts SHALL be calculated using the Minimum_Stock_Percentage of each machine (not averages)
3. WHEN machines are filtered by category, THE Summary_Counts SHALL update to reflect only visible machines
4. WHEN machines are filtered by search, THE Summary_Counts SHALL update to reflect only matching machines
5. WHEN a summary card is clicked, THE Dashboard_Display SHALL filter the machine grid by that status category

---

### Requirement 12: Rename Machine Detail Page Title

**User Story:** As an operator viewing a specific machine, I want clear context about what page I'm on, so that I understand I'm viewing detailed information.

#### Acceptance Criteria

1. WHEN the Machine_Detail_Page loads, THE Page_Title SHALL display "Machine Detail" (not "Machine Selector")
2. THE Page_Title SHALL be positioned consistently with the dashboard layout

---

### Requirement 13: Display Machine Identification on Detail Page

**User Story:** As an operator viewing machine details, I want clear machine identification using standardized codes, so that I can follow procedures correctly.

#### Acceptance Criteria

1. WHEN the Machine_Detail_Page loads, THE Header_Section SHALL display the Machine_Code (MCH-XXXX)
2. THE Header_Section SHALL display the Machine_Group_Code adjacent to the machine code
3. THE Header_Section SHALL NOT display the machine name
4. THE Header_Section SHALL use the same code-based identification as the dashboard cards

---

### Requirement 14: Display Comprehensive Machine Information on Detail Page

**User Story:** As an operator reviewing a specific machine, I want complete information about its current state, so that I can make informed decisions about resupply.

#### Acceptance Criteria

1. WHEN the Machine_Detail_Page renders, THE Information_Display SHALL show:
   - Machine Code (MCH-XXXX)
   - Machine Group Code
   - Overall Stock Status (NORMAL/LOW STOCK/CRITICAL)
   - Lowest Stock Percentage (the Minimum_Stock_Percentage)
   - SKU identifier
   - Priority Classification (PRIORITY/BO/REGULAR)
2. THE Information_Display SHALL present this data in a clear, scannable format
3. WHEN detailed material stock information is needed, THE Page_Display SHALL show per-material stock levels and percentages

---

### Requirement 15: Display Detailed Material Stock Information on Detail Page

**User Story:** As an operator needing detailed material breakdown, I want to see individual material stock levels, so that I can identify specific material shortages.

#### Acceptance Criteria

1. WHEN the Machine_Detail_Page renders, THE Material_Section SHALL display detailed information for each material:
   - Material name
   - Current stock quantity
   - Maximum stock capacity
   - Stock percentage (Current / Maximum × 100)
   - Unit of measurement
2. THE Material_Section SHALL list all materials associated with the machine
3. THE Material_Rows SHALL use consistent formatting and visual hierarchy

---

### Requirement 16: Maintain Responsive Layout Across Device Sizes

**User Story:** As an operator on various devices, I want the dashboard to work well on desktop, tablet, and mobile, so that I can monitor production from anywhere.

#### Acceptance Criteria

1. WHEN the dashboard renders on desktop (≥1024px width), THE Card_Layout SHALL display multiple cards in a grid (3+ columns)
2. WHEN the dashboard renders on tablet (768px-1023px width), THE Card_Layout SHALL display cards in a 2-column layout
3. WHEN the dashboard renders on mobile (<768px width), THE Card_Layout SHALL display cards in a single-column layout
4. WHEN navigating on any device size, THE Navigation_Bar SHALL remain accessible (horizontal scrollable on mobile if needed)
5. WHEN viewing on mobile, THE Machine_Card_Content SHALL remain fully readable and interactive

---

### Requirement 17: Preserve Industrial Dashboard Visual Aesthetic

**User Story:** As an operator familiar with the current dashboard, I want the redesign to maintain the existing visual style, so that my workflow remains consistent.

#### Acceptance Criteria

1. WHEN the dashboard renders, THE Visual_Style SHALL maintain the industrial dashboard design aesthetic from the current implementation
2. THE Color_Scheme SHALL use the existing colors:
   - CRITICAL status = Red (#ef4444)
   - LOW STOCK status = Amber (#f59e0b)
   - NORMAL status = Green (#10b981)
3. THE Typography AND Spacing SHALL remain consistent with current design standards
4. THE Component_Styling SHALL preserve the card-based layout structure

---

### Requirement 18: Filter Machines by Selected Category

**User Story:** As an operator managing specific production lines, I want to see only machines from my selected category, so that I can focus on relevant equipment.

#### Acceptance Criteria

1. WHEN the Building category is selected, THE Dashboard_Display SHALL show only machines with Machine_Group_Code = RTB
2. WHEN the Curing category is selected, THE Dashboard_Display SHALL show only machines with Machine_Group_Code = RTC
3. WHEN the Material 1 category is selected, THE Dashboard_Display SHALL show only machines with Machine_Group_Code in [RTE, RTL]
4. WHEN the Material 2 category is selected, THE Dashboard_Display SHALL show only machines with Machine_Group_Code in [RBG, RBF, RSC]
5. WHEN no category is selected, THE Dashboard_Display SHALL show all machines
6. WHEN switching categories, THE Summary_Counts SHALL update to reflect only machines in the selected category
7. WHEN switching categories, THE Search_Results SHALL be filtered to only show machines from the selected category

---

### Requirement 19: Support Multi-Criteria Search and Filtering

**User Story:** As an operator searching for specific machines or materials, I want to combine search with category filters, so that I can efficiently locate equipment.

#### Acceptance Criteria

1. WHEN a category is selected AND a search query is entered, THE Dashboard_Display SHALL apply both filters (AND logic)
2. WHEN searching by machine code, THE Search_Result SHALL match partial codes (e.g., "MCH-00" matches MCH-0001)
3. WHEN searching by SKU, THE Search_Result SHALL match exact or partial SKU values
4. WHEN searching by status, THE Search_Result SHALL match against NORMAL, LOW STOCK, or CRITICAL status values
5. WHEN searching by priority, THE Search_Result SHALL match against PRIORITY, BO, or REGULAR values
6. WHEN no matches are found, THE Dashboard_Display SHALL show an empty state with appropriate messaging

---

### Requirement 20: Navigate to Machine Detail from Card Click

**User Story:** As an operator needing detailed information about a machine, I want to click a card to view details, so that I can drill into specific machine data.

#### Acceptance Criteria

1. WHEN a machine card is clicked, THE Application_Navigation SHALL route to the Machine_Detail_Page for that machine
2. WHEN the Machine_Detail_Page loads, THE Machine_Identifier SHALL match the clicked machine
3. WHEN the back navigation is used, THE Application_Navigation SHALL return to the dashboard with previous filters preserved

---

### Requirement 21: Dynamic Summary Card Updates

**User Story:** As an operator tracking fleet status, I want summary statistics to update dynamically, so that I always see current information.

#### Acceptance Criteria

1. WHEN the machine data updates, THE Summary_Cards SHALL recalculate and display updated counts
2. WHEN category filters are applied, THE Summary_Cards SHALL reflect only machines in the selected category
3. WHEN search filters are applied, THE Summary_Cards SHALL reflect only matching machines
4. WHEN both category and search filters are applied, THE Summary_Cards SHALL reflect the intersection of both filters

---

### Requirement 22: Display Empty States Appropriately

**User Story:** As an operator, I want clear feedback when no machines are available, so that I understand why the dashboard is empty.

#### Acceptance Criteria

1. WHEN search or filter criteria result in no matches, THE Dashboard_Display SHALL show an empty state message
2. THE Empty_State_Message SHALL indicate the reason (e.g., "No machines found matching: [search term]")
3. WHEN in an empty state, THE Dashboard_Display SHALL provide guidance to clear filters or modify the search

---

