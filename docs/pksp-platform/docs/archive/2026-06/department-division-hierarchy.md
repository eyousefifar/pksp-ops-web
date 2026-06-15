# Department and Division Hierarchy

## Organization Structure

PKSP's organizational hierarchy has two levels relevant to Opsflow:

```mermaid
graph TD
    subgraph Divisions
        D1[معاونت توسعه\nو زیرساخت]
        D2[معاونت مالی]
        D3[معاونت فنی\nو مهندسی]
        D4[معاونت حقوقی\nو قراردادها]
        D5[معاونت اداری\nو منابع انسانی]
    end

    subgraph Departments
        DP1[فنی و مهندسی]
        DP2[پروژه‌ها]
        DP3[امور مالی]
        DP4[حقوقی]
        DP5[اداری]
        DP6[...]
    end

    D1 --> DP1
    D1 --> DP2
    D2 --> DP3
    D4 --> DP4
    D5 --> DP5
```

## Division Manager Assignment

A division manager can be assigned in two ways:

1. **By department** — if the user's `UserProfile.department` belongs to a division, they automatically manage that division.
2. **Explicit M2M** — via `UserProfile.managed_divisions`, a user can manage a division even if their own department belongs to a different division.

This allows, for example, an executive whose profile is in one division to manage reviews for another division.

## How Division Affects Workflows

- **Purchase request routing**: After submission, a PR goes to the division manager of the requester's department's division.
- **Pending actions**: Division managers see pending PRs filtered by their managed divisions.
- **Visibility**: Division managers see records only for divisions they manage.
