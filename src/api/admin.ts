import { apiFetch } from "./client"

export type VendorProperty = {
  id: string
  vendorId: string
  title: string
  description: string
  address: string
  city: string
  type: "HOUSE" | "VILLA" | "APARTMENT" | "HOTEL"
  rating: string | number
  amenities: string[]
  latitude: number
  longitude: number
  imageUrl: string
  minStay: string
  roomTypes?: VendorRoomType[]
}

export type VendorRoomType = {
  id: string
  propertyId: string
  name: string
  pricePerMonth: string | number
  seatCapacity: number
  hasAC: boolean
  rooms?: VendorRoom[]
}

export type VendorRoom = {
  id: string
  roomTypeId: string
  roomLabel: string
  isAvailable: boolean
}

export type AdminBooking = {
  id: string
  tenantId: string
  roomId: string
  seatNumber: number
  leaseStart: string
  leaseEnd: string
  durationMonths: number
  totalAmount: string | number
  paymentStatus: "PENDING" | "PAID" | "FAILED"
  bookingStatus: "CONFIRMED" | "CANCELLED" | "EXPIRED" | "PENDING"
  createdAt: string
  tenant: {
    id: string
    displayName: string
    email: string
    avatarUrl: string | null
    bioTag: string | null
  }
  room: {
    id: string
    roomLabel: string
    roomType: {
      id: string
      name: string
      property: {
        id: string
        title: string
        city: string
        address: string
      }
    }
  }
}

export async function fetchMyProperties(): Promise<VendorProperty[]> {
  return apiFetch<VendorProperty[]>("/properties/mine", { auth: true })
}

export async function createPropertyApi(
  data: Partial<VendorProperty>
): Promise<VendorProperty> {
  return apiFetch<VendorProperty>("/properties", {
    method: "POST",
    auth: true,
    body: JSON.stringify(data),
  })
}

export async function updatePropertyApi(
  id: string,
  data: Partial<VendorProperty>
): Promise<VendorProperty> {
  return apiFetch<VendorProperty>(`/properties/${id}`, {
    method: "PATCH",
    auth: true,
    body: JSON.stringify(data),
  })
}

export async function deletePropertyApi(id: string): Promise<void> {
  return apiFetch<void>(`/properties/${id}`, {
    method: "DELETE",
    auth: true,
  })
}

export async function uploadCoverImageApi(file: File): Promise<string> {
  const token = (await import("./client")).getAccessToken()
  const formData = new FormData()
  formData.append("image", file)
  const headers = new Headers()
  if (token) headers.set("Authorization", `Bearer ${token}`)
  const res = await fetch(
    `${(await import("./config")).API_URL}/uploads/cover-image`,
    {
      method: "POST",
      headers,
      body: formData,
    }
  )
  if (!res.ok) throw new Error(`Upload failed: ${res.status}`)
  const data = await res.json()
  return data.url
}

export async function createRoomTypeApi(
  propertyId: string,
  data: {
    name: string
    pricePerMonth: number
    seatCapacity: number
    hasAC?: boolean
  }
): Promise<VendorRoomType> {
  return apiFetch<VendorRoomType>(`/properties/${propertyId}/room-types`, {
    method: "POST",
    auth: true,
    body: JSON.stringify(data),
  })
}

export async function updateRoomTypeApi(
  propertyId: string,
  roomTypeId: string,
  data: Partial<{
    name: string
    pricePerMonth: number
    seatCapacity: number
    hasAC?: boolean
  }>
): Promise<VendorRoomType> {
  return apiFetch<VendorRoomType>(
    `/properties/${propertyId}/room-types/${roomTypeId}`,
    {
      method: "PATCH",
      auth: true,
      body: JSON.stringify(data),
    }
  )
}

export async function deleteRoomTypeApi(
  propertyId: string,
  roomTypeId: string
): Promise<void> {
  return apiFetch<void>(
    `/properties/${propertyId}/room-types/${roomTypeId}`,
    {
      method: "DELETE",
      auth: true,
    }
  )
}

export async function createRoomApi(
  propertyId: string,
  roomTypeId: string,
  data: { roomLabel: string; isAvailable?: boolean }
): Promise<VendorRoom> {
  return apiFetch<VendorRoom>(
    `/properties/${propertyId}/room-types/${roomTypeId}/rooms`,
    {
      method: "POST",
      auth: true,
      body: JSON.stringify(data),
    }
  )
}

export async function deleteRoomApi(
  propertyId: string,
  roomTypeId: string,
  roomId: string
): Promise<void> {
  return apiFetch<void>(
    `/properties/${propertyId}/room-types/${roomTypeId}/rooms/${roomId}`,
    {
      method: "DELETE",
      auth: true,
    }
  )
}

export async function fetchAdminBookingsApi(): Promise<AdminBooking[]> {
  return apiFetch<AdminBooking[]>("/bookings/admin", { auth: true })
}
