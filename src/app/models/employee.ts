/** Ein Mitarbeiter, so wie ihn der Employee-Service liefert. */
export interface Employee {
  id: number;
  lastName: string;
  firstName: string;
  street: string;
  postcode: string;
  city: string;
  phone: string;
}
