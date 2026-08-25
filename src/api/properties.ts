import type { Property, PropertyDetail } from "@/types/property"
import { apiFetch } from "./client"

export async function fetchProperties(): Promise<Property[]> {
  return apiFetch<Property[]>("/properties")
}

export async function fetchPropertyDetail(id: string): Promise<PropertyDetail> {
  return apiFetch<PropertyDetail>(`/properties/${id}`)
}
