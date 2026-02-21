# Shareit Application - Test Plan
## QA Test Documentation

**Application:** Shareit - Multi-User Group Expense Tracker  
**Version:** 1.0.0  
**Test Date:** February 19, 2026  
**QA Engineer:** GitHub Copilot  

---

## User Personas

### Persona 1: Sarah (The Trip Organizer)
- **Age:** 28, Marketing Manager
- **Tech Savvy:** High
- **Goal:** Manage expenses for her upcoming Europe trip with 8 friends
- **Pain Points:** Needs quick expense entry, fair splitting, and real-time updates
- **Device:** iPhone 14, uses mobile primarily
- **Usage Pattern:** Heavy user, multiple groups, frequent expense entries

### Persona 2: Mike (The Roommate)
- **Age:** 24, Graduate Student
- **Tech Savvy:** Medium
- **Goal:** Split rent and utilities with 3 roommates
- **Pain Points:** Wants simple 1/4 splits, monthly summaries
- **Device:** Android phone, occasional laptop use
- **Usage Pattern:** Regular user, one main group, monthly recurring expenses

### Persona 3: Priya (The Small Business Owner)
- **Age:** 35, Boutique Owner
- **Tech Savvy:** Medium
- **Goal:** Track business expenses with employees, need INR support
- **Pain Points:** Multi-currency transactions, detailed categorization
- **Device:** iPad and desktop
- **Usage Pattern:** Daily user, needs export features for accounting

### Persona 4: David (The Event Organizer)
- **Age:** 42, Community Leader
- **Tech Savvy:** Low-Medium
- **Goal:** Manage expenses for community events and fundraisers
- **Pain Points:** Simple interface, viewing-only access for some members
- **Device:** Desktop PC primarily
- **Usage Pattern:** Occasional heavy use during events

### Persona 5: Emma (The Viewer)
- **Age:** 30, Graphic Designer
- **Tech Savvy:** High
- **Goal:** Track group expenses without adding them
- **Pain Points:** Want transparency without responsibility
- **Device:** Multiple devices
- **Usage Pattern:** View-only, checks periodically

---

## Test Scope

### In Scope:
- Authentication (Register, Login, Logout)
- Group Management (Create, View, Edit, Delete)
- Member Management (Add, Remove, Role Assignment)
- Expense Management (Create, View, Edit, Delete, Split)
- Multi-Currency Support (USD, INR)
- Role-Based Access Control (Owner, Admin, Member, Viewer)
- Data Export (CSV)
- Responsive Design (Mobile, Tablet, Desktop)
- Offline Functionality (PWA)

### Out of Scope:
- Payment Integration
- Email Notifications
- Mobile Native Apps (iOS/Android)
- Third-party Integrations

---

## Test Environment

- **Frontend URL:** http://localhost:5173
- **Backend URL:** http://localhost:3001
- **Database:** SQLite (better-sqlite3)
- **Browser:** Chrome 121+, Firefox 122+, Safari 17+, Edge 121+
- **Node Version:** v22.22.0

---

## Test Categories

1. **Functional Testing** - Verify all features work as expected
2. **UI/UX Testing** - Check interface, responsiveness, accessibility
3. **Security Testing** - Authentication, authorization, data validation
4. **Performance Testing** - Load times, responsiveness
5. **Integration Testing** - Frontend-Backend communication
6. **Compatibility Testing** - Cross-browser, cross-device
7. **Regression Testing** - Ensure existing features still work

---

## Risk Assessment

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| Data loss during offline sync | High | Medium | Implement conflict resolution |
| Unauthorized access to groups | High | Low | Strong JWT validation |
| Incorrect expense splitting | High | Medium | Extensive calculation tests |
| Poor mobile experience | Medium | Low | Responsive design testing |
| Browser compatibility issues | Medium | Medium | Test on multiple browsers |

---
