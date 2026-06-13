import { crmCopy } from "./copy";
import type { CustomerType } from "./model";

export function getCustomerTypeLabel(customerType: CustomerType | string) {
  return crmCopy.customer.types[customerType as CustomerType] ?? customerType;
}
