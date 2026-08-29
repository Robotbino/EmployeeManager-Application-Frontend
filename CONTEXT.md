# EmployeeManager

A directory of the people an organisation employs, and the sign-in that gates access to it.

The context holds **two different kinds of person** and has historically shown only one of them.
Keeping them apart is the point of the language below: the person doing the managing and the person
being managed are never the same record, and the system draws no link between them.

## Language

**Employee**:
A person whose record is kept in the directory. Has a name, job title, and contact details.
Never signs in.
_Avoid_: Staff member, worker, user, person

**User**:
A person who signs in to view and change the directory. Identified by a first name, surname, and
email address.
_Avoid_: Account, admin, member, employee

**Employee Code**:
The stable public identifier for an Employee — the one safe to quote outside the system. Distinct
from the internal record number, which is a storage detail and never shown.
_Avoid_: Employee ID, ID, user code, reference
