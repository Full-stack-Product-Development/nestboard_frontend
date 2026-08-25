import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  Building2,
  House,
  Plus,
  Edit2,
  Trash2,
  Image as ImageIcon,
  DollarSign,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  Layers,
  X,
} from "lucide-react"
import { useAuth } from "@/components/auth/AuthProvider"
import {
  fetchMyProperties,
  fetchAdminBookingsApi,
  createPropertyApi,
  updatePropertyApi,
  deletePropertyApi,
  uploadCoverImageApi,
  createRoomTypeApi,
  deleteRoomTypeApi,
  createRoomApi,
  deleteRoomApi,
  type VendorProperty,
} from "@/api/admin"
import { fetchPropertyDetail } from "@/api/properties"


function formatTodayLong(): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date())
}

export function AdminDashboard() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const displayName = user?.displayName || user?.email || "Vendor"

  const [activeTab, setActiveTab] = useState<"properties" | "bookings">("properties")
  const [propertyModalOpen, setPropertyModalOpen] = useState(false)
  const [editingProperty, setEditingProperty] = useState<VendorProperty | null>(null)
  const [roomModalProperty, setRoomModalProperty] = useState<VendorProperty | null>(null)

  // Queries
  const { data: properties = [], isLoading: propertiesLoading } = useQuery({
    queryKey: ["my-properties"],
    queryFn: fetchMyProperties,
  })

  const { data: adminBookings = [], isLoading: bookingsLoading } = useQuery({
    queryKey: ["admin-bookings"],
    queryFn: fetchAdminBookingsApi,
  })

  // Selected property detail query for room management modal
  const { data: selectedPropertyDetail, refetch: refetchPropertyDetail } = useQuery({
    queryKey: ["property-detail", roomModalProperty?.id],
    queryFn: () => (roomModalProperty ? fetchPropertyDetail(roomModalProperty.id) : null),
    enabled: !!roomModalProperty,
  })

  // Mutations
  const deletePropertyMutation = useMutation({
    mutationFn: deletePropertyApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-properties"] })
    },
  })


  // Metrics calculation
  const totalProperties = properties.length
  const totalRooms = properties.reduce(
    (acc, p) => acc + (p.roomTypes?.reduce((rAcc, rt) => rAcc + (rt.rooms?.length || 0), 0) || 0),
    0
  )

  const activeBookingsCount = adminBookings.filter(
    (b) => b.bookingStatus === "CONFIRMED"
  ).length
  const occupancyRate = totalRooms > 0 ? Math.round((activeBookingsCount / totalRooms) * 100) : 0

  const monthlyRevenue = adminBookings
    .filter((b) => b.bookingStatus === "CONFIRMED" && b.paymentStatus === "PAID")
    .reduce((sum, b) => sum + Number(b.totalAmount), 0)

  return (
    <div className="min-h-screen bg-gray-50 px-6 pt-28 pb-16">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              Welcome, {displayName}
            </h1>
            <p className="mt-1 text-sm text-gray-500">{formatTodayLong()} • Vendor Management Surface</p>
          </div>
          <button
            onClick={() => {
              setEditingProperty(null)
              setPropertyModalOpen(true)
            }}
            className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary/90 transition-all self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            Add New Property
          </button>
        </div>

        {/* Portfolio Stats */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Properties</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                <Building2 className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold text-gray-900">{totalProperties}</p>
            <p className="mt-1 text-xs text-gray-500">Active listings in portfolio</p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Rooms</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <House className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold text-gray-900">{totalRooms}</p>
            <p className="mt-1 text-xs text-gray-500">Available physical units</p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Occupancy Rate</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Users className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold text-gray-900">{occupancyRate}%</p>
            <p className="mt-1 text-xs text-gray-500">{activeBookingsCount} occupied units</p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Portfolio Revenue</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-600">
                <DollarSign className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold text-gray-900">
              LKR {monthlyRevenue.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-gray-500">Total confirmed bookings</p>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex gap-8">
            <button
              onClick={() => setActiveTab("properties")}
              className={`pb-4 text-sm font-semibold border-b-2 transition-all ${
                activeTab === "properties"
                  ? "border-primary text-primary"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              My Properties ({properties.length})
            </button>
            <button
              onClick={() => setActiveTab("bookings")}
              className={`pb-4 text-sm font-semibold border-b-2 transition-all ${
                activeTab === "bookings"
                  ? "border-primary text-primary"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              Inventory Bookings ({adminBookings.length})
            </button>
          </nav>
        </div>

        {/* Properties Tab Content */}
        {activeTab === "properties" && (
          <div>
            {propertiesLoading ? (
              <div className="py-12 text-center text-gray-500">Loading properties...</div>
            ) : properties.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-300 p-12 text-center">
                <Building2 className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-3 text-lg font-semibold text-gray-900">No properties added yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Get started by creating your first property listing.
                </p>
                <button
                  onClick={() => {
                    setEditingProperty(null)
                    setPropertyModalOpen(true)
                  }}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <Plus className="h-4 w-4" />
                  Add Property
                </button>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {properties.map((property) => (
                  <div
                    key={property.id}
                    className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all hover:shadow-md"
                  >
                    <div className="relative h-44 w-full bg-gray-100">
                      <img
                        src={property.imageUrl}
                        alt={property.title}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          ;(e.target as HTMLImageElement).src =
                            "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800"
                        }}
                      />
                      <span className="absolute top-3 right-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-gray-800 backdrop-blur-sm">
                        {property.type}
                      </span>
                    </div>

                    <div className="p-5 space-y-3">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900 line-clamp-1">
                          {property.title}
                        </h3>
                        <p className="text-xs text-gray-500">
                          {property.address}, {property.city}
                        </p>
                      </div>

                      <p className="text-xs text-gray-600 line-clamp-2">{property.description}</p>

                      <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
                        <span>Min stay: {property.minStay || "1 month"}</span>
                        <span>{property.amenities?.length || 0} Amenities</span>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center justify-between pt-3 gap-2">
                        <button
                          onClick={() => setRoomModalProperty(property)}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-200 transition-colors"
                        >
                          <Layers className="h-3.5 w-3.5" />
                          Manage Rooms
                        </button>
                        <button
                          onClick={() => {
                            setEditingProperty(property)
                            setPropertyModalOpen(true)
                          }}
                          title="Edit Property"
                          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete property "${property.title}"?`)) {
                              deletePropertyMutation.mutate(property.id)
                            }
                          }}
                          title="Delete Property"
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Bookings Tab Content */}
        {activeTab === "bookings" && (
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            {bookingsLoading ? (
              <div className="py-12 text-center text-gray-500">Loading inventory bookings...</div>
            ) : adminBookings.length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                No bookings have been made against your property inventory yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-600">
                  <thead className="bg-gray-50 text-xs uppercase font-semibold text-gray-500">
                    <tr>
                      <th className="px-6 py-4">Tenant</th>
                      <th className="px-6 py-4">Property & Unit</th>
                      <th className="px-6 py-4">Seat #</th>
                      <th className="px-6 py-4">Lease Window</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Total Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {adminBookings.map((booking) => (
                      <tr key={booking.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 font-medium text-gray-900">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-600">
                              {booking.tenant.displayName?.charAt(0) || "T"}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">{booking.tenant.displayName}</p>
                              <p className="text-xs text-gray-400">{booking.tenant.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-medium text-gray-800">
                            {booking.room.roomType.property.title}
                          </p>
                          <p className="text-xs text-gray-400">
                            {booking.room.roomType.name} • {booking.room.roomLabel}
                          </p>
                        </td>
                        <td className="px-6 py-4 font-semibold text-gray-700">
                          Seat #{booking.seatNumber}
                        </td>
                        <td className="px-6 py-4 text-xs text-gray-600">
                          {new Date(booking.leaseStart).toLocaleDateString()} -{" "}
                          {new Date(booking.leaseEnd).toLocaleDateString()}
                          <span className="block text-gray-400">({booking.durationMonths} months)</span>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              booking.bookingStatus === "CONFIRMED"
                                ? "bg-green-50 text-green-700"
                                : booking.bookingStatus === "PENDING"
                                ? "bg-yellow-50 text-yellow-700"
                                : "bg-red-50 text-red-700"
                            }`}
                          >
                            {booking.bookingStatus === "CONFIRMED" && <CheckCircle2 className="h-3 w-3" />}
                            {booking.bookingStatus === "PENDING" && <Clock className="h-3 w-3" />}
                            {booking.bookingStatus === "EXPIRED" && <XCircle className="h-3 w-3" />}
                            {booking.bookingStatus}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-bold text-gray-900">
                          LKR {Number(booking.totalAmount).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Property Create/Edit Modal */}
        {propertyModalOpen && (
          <PropertyModal
            editingProperty={editingProperty}
            onClose={() => setPropertyModalOpen(false)}
            onSuccess={() => {
              setPropertyModalOpen(false)
              queryClient.invalidateQueries({ queryKey: ["my-properties"] })
            }}
          />
        )}

        {/* Room Types & Rooms Management Modal */}
        {roomModalProperty && (
          <RoomManagementModal
            property={roomModalProperty}
            propertyDetail={selectedPropertyDetail}
            onClose={() => setRoomModalProperty(null)}
            refetchDetail={refetchPropertyDetail}
          />
        )}
      </div>
    </div>
  )
}

// Property Form Modal Component
function PropertyModal({
  editingProperty,
  onClose,
  onSuccess,
}: {
  editingProperty: VendorProperty | null
  onClose: () => void
  onSuccess: () => void
}) {
  const [title, setTitle] = useState(editingProperty?.title || "")
  const [type, setType] = useState<"HOUSE" | "VILLA" | "APARTMENT" | "HOTEL">(
    editingProperty?.type || "APARTMENT"
  )
  const [address, setAddress] = useState(editingProperty?.address || "")
  const [city, setCity] = useState(editingProperty?.city || "")
  const [description, setDescription] = useState(editingProperty?.description || "")
  const [amenitiesStr, setAmenitiesStr] = useState(editingProperty?.amenities?.join(", ") || "")
  const [minStay, setMinStay] = useState(editingProperty?.minStay || "1 month")
  const [latitude, setLatitude] = useState(editingProperty?.latitude || 6.9271)
  const [longitude, setLongitude] = useState(editingProperty?.longitude || 79.8612)
  const [imageUrl, setImageUrl] = useState(
    editingProperty?.imageUrl || "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800"
  )
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError(null)
    try {
      const url = await uploadCoverImageApi(file)
      setImageUrl(url)
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to upload cover image")
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    const payload = {
      title,
      type,
      address,
      city,
      description,
      amenities: amenitiesStr.split(",").map((s) => s.trim()).filter(Boolean),
      minStay,
      latitude: Number(latitude),
      longitude: Number(longitude),
      imageUrl,
    }

    try {
      if (editingProperty) {
        await updatePropertyApi(editingProperty.id, payload)
      } else {
        await createPropertyApi(payload)
      }
      onSuccess()
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Failed to save property")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl border border-gray-100 my-8">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">
            {editingProperty ? "Edit Property" : "Create New Property"}
          </h2>
          <button onClick={onClose} className="rounded-lg p-1 text-gray-400 hover:bg-gray-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-gray-700">Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700">Property Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="mt-1 block w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
              >
                <option value="HOUSE">HOUSE</option>
                <option value="VILLA">VILLA</option>
                <option value="APARTMENT">APARTMENT</option>
                <option value="HOTEL">HOTEL</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-gray-700">Address</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700">City</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-gray-700">Latitude</label>
              <input
                type="number"
                step="any"
                required
                value={latitude}
                onChange={(e) => setLatitude(Number(e.target.value))}
                className="mt-1 block w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700">Longitude</label>
              <input
                type="number"
                step="any"
                required
                value={longitude}
                onChange={(e) => setLongitude(Number(e.target.value))}
                className="mt-1 block w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
          </div>


          <div>
            <label className="block text-xs font-semibold text-gray-700">Description</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 block w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-gray-700">Amenities (comma-separated)</label>
              <input
                type="text"
                placeholder="WiFi, Pool, AC, Parking"
                value={amenitiesStr}
                onChange={(e) => setAmenitiesStr(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700">Minimum Stay</label>
              <input
                type="text"
                value={minStay}
                onChange={(e) => setMinStay(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700">Cover Image</label>
            <div className="mt-1 flex items-center gap-3">
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="flex-1 rounded-xl border border-gray-300 px-3 py-2 text-sm"
                placeholder="Image URL"
              />
              <label className="flex items-center gap-1.5 rounded-xl border border-gray-300 bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-700 cursor-pointer hover:bg-gray-100">
                <ImageIcon className="h-4 w-4" />
                {uploading ? "Uploading..." : "Upload File"}
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || uploading}
              className="rounded-xl bg-primary px-5 py-2 text-xs font-semibold text-white hover:bg-primary/90 disabled:opacity-50"
            >
              {submitting ? "Saving..." : editingProperty ? "Update Property" : "Create Property"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// Room Types & Rooms Management Modal
function RoomManagementModal({
  property,
  propertyDetail,
  onClose,
  refetchDetail,
}: {
  property: VendorProperty
  propertyDetail: any
  onClose: () => void
  refetchDetail: () => void
}) {
  const [newTypeName, setNewTypeName] = useState("")
  const [newTypePrice, setNewTypePrice] = useState("")
  const [newTypeCapacity, setNewTypeCapacity] = useState("2")
  const [newTypeHasAC, setNewTypeHasAC] = useState(true)

  const [selectedRoomTypeId, setSelectedRoomTypeId] = useState<string | null>(null)
  const [newRoomLabel, setNewRoomLabel] = useState("")
  const [error, setError] = useState<string | null>(null)

  const handleAddRoomType = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      await createRoomTypeApi(property.id, {
        name: newTypeName,
        pricePerMonth: Number(newTypePrice),
        seatCapacity: Number(newTypeCapacity),
        hasAC: newTypeHasAC,
      })
      setNewTypeName("")
      setNewTypePrice("")
      refetchDetail()
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to add room type")
    }
  }

  const handleAddRoom = async (e: React.FormEvent, roomTypeId: string) => {
    e.preventDefault()
    setError(null)
    try {
      await createRoomApi(property.id, roomTypeId, { roomLabel: newRoomLabel })
      setNewRoomLabel("")
      refetchDetail()
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to add room")
    }
  }

  const roomTypes = propertyDetail?.roomTypes || []

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-xl border border-gray-100 my-8">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Manage Rooms & Tiers</h2>
            <p className="text-xs text-gray-500">{property.title} • {property.city}</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-gray-400 hover:bg-gray-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <div className="mt-6 space-y-6">
          {/* Add Room Type Form */}
          <form onSubmit={handleAddRoomType} className="rounded-xl bg-gray-50 p-4 border border-gray-200">
            <h3 className="text-sm font-bold text-gray-800 mb-3">Add Room Type / Tier</h3>
            <div className="grid gap-3 sm:grid-cols-4">
              <div>
                <input
                  type="text"
                  placeholder="Tier Name (e.g. Deluxe)"
                  required
                  value={newTypeName}
                  onChange={(e) => setNewTypeName(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <input
                  type="number"
                  placeholder="Price / Month (LKR)"
                  required
                  value={newTypePrice}
                  onChange={(e) => setNewTypePrice(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <input
                  type="number"
                  placeholder="Seat Capacity"
                  required
                  value={newTypeCapacity}
                  onChange={(e) => setNewTypeCapacity(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-1.5 text-xs text-gray-700 font-medium">
                  <input
                    type="checkbox"
                    checked={newTypeHasAC}
                    onChange={(e) => setNewTypeHasAC(e.target.checked)}
                  />
                  Has AC
                </label>
                <button
                  type="submit"
                  className="ml-auto rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white hover:bg-primary/90"
                >
                  Add Tier
                </button>
              </div>
            </div>
          </form>

          {/* List Room Types */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-gray-800">Configured Room Tiers ({roomTypes.length})</h3>
            {roomTypes.length === 0 ? (
              <p className="text-xs text-gray-500">No room tiers configured yet.</p>
            ) : (
              roomTypes.map((rt: any) => (
                <div key={rt.id} className="rounded-xl border border-gray-200 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm">
                        {rt.name} <span className="text-xs text-gray-500">({rt.hasAC ? "AC" : "Non-AC"})</span>
                      </h4>
                      <p className="text-xs text-gray-500">
                        LKR {Number(rt.pricePerMonth).toLocaleString()} / month • {rt.seatCapacity} seats per room
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        deleteRoomTypeApi(property.id, rt.id).then(() => refetchDetail())
                      }
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                      title="Delete Room Type"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Physical Rooms */}
                  <div className="pt-2 border-t border-gray-100">
                    <p className="text-xs font-semibold text-gray-700 mb-2">Physical Rooms ({rt.rooms?.length || 0}):</p>
                    <div className="flex flex-wrap gap-2 items-center">
                      {rt.rooms?.map((r: any) => (
                        <span
                          key={r.id}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-800"
                        >
                          {r.roomLabel || r.id.substring(0, 6)}
                          <button
                            onClick={() =>
                              deleteRoomApi(property.id, rt.id, r.id).then(() => refetchDetail())
                            }
                            className="text-gray-400 hover:text-red-500"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}

                      {/* Add room label inline form */}
                      <form
                        onSubmit={(e) => handleAddRoom(e, rt.id)}
                        className="flex items-center gap-1"
                      >
                        <input
                          type="text"
                          placeholder="Room Label (e.g. 101)"
                          required
                          value={selectedRoomTypeId === rt.id ? newRoomLabel : ""}
                          onFocus={() => setSelectedRoomTypeId(rt.id)}
                          onChange={(e) => {
                            setSelectedRoomTypeId(rt.id)
                            setNewRoomLabel(e.target.value)
                          }}
                          className="w-32 rounded-lg border border-gray-300 px-2 py-1 text-xs"
                        />
                        <button
                          type="submit"
                          className="rounded-lg bg-gray-800 px-2.5 py-1 text-xs font-semibold text-white hover:bg-gray-900"
                        >
                          Add Room
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
