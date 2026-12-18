import { useState, useEffect } from "react";
import { Save, Plus, Trash2 } from "lucide-react";
import {
  getRestaurantSettings,
  updateRestaurantSettings,
} from "../../services/settingsService";
import { STORAGE_BUCKETS } from "../../services/supabase/storageService";
import { useRestaurantData } from "../../context/RestaurantDataContext";
import { useToast } from "../../context/ToastContext";
import AdminLoadingSkeleton from "../../components/shared/AdminLoadingSkeleton";
import ImageUploadField from "../../components/shared/ImageUploadField";

export default function Settings() {
  const toast = useToast();
  const { refresh: refreshPublicSettings } = useRestaurantData();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    restaurant_name: "",
    legal_name: "",
    subtitle: "",
    motto: "",
    dietary_note: "",
    logo_url: "",
    logo_storage_path: "",
    contact_number: "",
    secondary_phone: "",
    email: "",
    address: "",
    short_address: "",
    google_maps_url: "",
    instagram_url: "",
    facebook_url: "",
    opening_hours: [],
    homepage_heading: "",
    homepage_description: "",
    restaurant_intro: "",
  });

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await getRestaurantSettings();
        if (data) {
          setForm({
            restaurant_name: data.restaurant_name || "",
            legal_name: data.legal_name || "",
            subtitle: data.subtitle || "",
            motto: data.motto || "",
            dietary_note: data.dietary_note || "",
            logo_url: data.logo_url || "",
            logo_storage_path: data.logo_storage_path || "",
            contact_number: data.contact_number || "",
            secondary_phone: data.secondary_phone || "",
            email: data.email || "",
            address: data.address || "",
            short_address: data.short_address || "",
            google_maps_url: data.google_maps_url || "",
            instagram_url: data.instagram_url || "",
            facebook_url: data.facebook_url || "",
            opening_hours: Array.isArray(data.opening_hours)
              ? data.opening_hours
              : [],
            homepage_heading: data.homepage_heading || "",
            homepage_description: data.homepage_description || "",
            restaurant_intro: data.restaurant_intro || "",
          });
        }
      } catch (err) {
        toast.error(err.message || "Failed to load restaurant settings.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const updateHourRow = (idx, key, value) => {
    setForm((prev) => ({
      ...prev,
      opening_hours: prev.opening_hours.map((row, i) =>
        i === idx ? { ...row, [key]: value } : row
      ),
    }));
  };

  const addHourRow = () => {
    setForm((prev) => ({
      ...prev,
      opening_hours: [
        ...prev.opening_hours,
        { label: "Service", time: "11:30 AM – 10:30 PM" },
      ],
    }));
  };

  const removeHourRow = (idx) => {
    setForm((prev) => ({
      ...prev,
      opening_hours: prev.opening_hours.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.restaurant_name.trim()) {
      toast.error("Restaurant name is required.");
      return;
    }

    setSaving(true);
    try {
      await updateRestaurantSettings(form);
      await refreshPublicSettings();
      toast.success("Website settings saved and synced with live site.");
    } catch (err) {
      toast.error(err.message || "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <AdminLoadingSkeleton rows={6} />;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#8C7052]">
            Brand & Public Configuration
          </p>
          <h1 className="font-serif-display text-3xl text-[#17110E] mt-1">
            Website Settings
          </h1>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#17110E] text-[#F4EBDD] hover:bg-[#2A201B] text-xs font-medium uppercase tracking-wider cursor-pointer shadow-md disabled:opacity-60"
        >
          <Save className="w-4 h-4 text-[#C5A477]" />
          <span>{saving ? "Saving..." : "Save Settings"}</span>
        </button>
      </div>

      {/* Brand Identity & Logo */}
      <div className="rounded-2xl bg-[#FAF6EE] border border-[#D8C5A8] p-6 space-y-5 text-xs">
        <h2 className="font-serif-display text-xl text-[#17110E] border-b border-[#D8C5A8]/60 pb-2">
          Brand Identity & Logo
        </h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
              Restaurant Name *
            </label>
            <input
              type="text"
              required
              value={form.restaurant_name}
              onChange={(e) =>
                setForm((p) => ({ ...p, restaurant_name: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
              Legal Name
            </label>
            <input
              type="text"
              value={form.legal_name}
              onChange={(e) =>
                setForm((p) => ({ ...p, legal_name: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
              Motto
            </label>
            <input
              type="text"
              value={form.motto}
              onChange={(e) =>
                setForm((p) => ({ ...p, motto: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
              Dietary Note
            </label>
            <input
              type="text"
              value={form.dietary_note}
              onChange={(e) =>
                setForm((p) => ({ ...p, dietary_note: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8]"
            />
          </div>
        </div>

        <ImageUploadField
          label="Restaurant Logo (restaurant-assets)"
          bucket={STORAGE_BUCKETS.ASSETS}
          prefix="logo"
          imageUrl={form.logo_url}
          onChange={({ image_url, storage_path }) =>
            setForm((p) => ({
              ...p,
              logo_url: image_url,
              logo_storage_path: storage_path ?? p.logo_storage_path,
            }))
          }
        />
      </div>

      {/* Contact, Location & Social Links */}
      <div className="rounded-2xl bg-[#FAF6EE] border border-[#D8C5A8] p-6 space-y-5 text-xs">
        <h2 className="font-serif-display text-xl text-[#17110E] border-b border-[#D8C5A8]/60 pb-2">
          Contact, Location & Social Channels
        </h2>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
              Primary Contact Number
            </label>
            <input
              type="text"
              value={form.contact_number}
              onChange={(e) =>
                setForm((p) => ({ ...p, contact_number: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
              Secondary Phone
            </label>
            <input
              type="text"
              value={form.secondary_phone}
              onChange={(e) =>
                setForm((p) => ({ ...p, secondary_phone: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm((p) => ({ ...p, email: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8]"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
              Full Restaurant Address
            </label>
            <textarea
              rows={2}
              value={form.address}
              onChange={(e) =>
                setForm((p) => ({ ...p, address: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
              Short Address (Header/Footer)
            </label>
            <input
              type="text"
              value={form.short_address}
              onChange={(e) =>
                setForm((p) => ({ ...p, short_address: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8]"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
              Google Maps URL
            </label>
            <input
              type="url"
              value={form.google_maps_url}
              onChange={(e) =>
                setForm((p) => ({ ...p, google_maps_url: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
              Instagram URL
            </label>
            <input
              type="url"
              value={form.instagram_url}
              onChange={(e) =>
                setForm((p) => ({ ...p, instagram_url: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
              Facebook URL
            </label>
            <input
              type="url"
              value={form.facebook_url}
              onChange={(e) =>
                setForm((p) => ({ ...p, facebook_url: e.target.value }))
              }
              placeholder="https://facebook.com/..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8]"
            />
          </div>
        </div>
      </div>

      {/* Opening Hours & Homepage Copy */}
      <div className="rounded-2xl bg-[#FAF6EE] border border-[#D8C5A8] p-6 space-y-5 text-xs">
        <div className="flex items-center justify-between border-b border-[#D8C5A8]/60 pb-2">
          <h2 className="font-serif-display text-xl text-[#17110E]">
            Opening Hours & Editorial Copy
          </h2>
          <button
            type="button"
            onClick={addHourRow}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#D8C5A8] hover:border-[#C5A477] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Service Slot</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {form.opening_hours.map((slot, idx) => (
            <div key={idx} className="grid sm:grid-cols-12 gap-3 items-center">
              <input
                type="text"
                value={slot.label}
                onChange={(e) => updateHourRow(idx, "label", e.target.value)}
                placeholder="Lunch Service"
                className="sm:col-span-5 px-3.5 py-2 rounded-xl bg-white border border-[#D8C5A8]"
              />
              <input
                type="text"
                value={slot.time}
                onChange={(e) => updateHourRow(idx, "time", e.target.value)}
                placeholder="11:30 AM – 3:00 PM"
                className="sm:col-span-6 px-3.5 py-2 rounded-xl bg-white border border-[#D8C5A8]"
              />
              <button
                type="button"
                onClick={() => removeHourRow(idx)}
                className="sm:col-span-1 p-2 rounded-xl bg-white border border-[#D8C5A8] text-red-700 flex items-center justify-center cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div>
          <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
            Homepage Heading
          </label>
          <input
            type="text"
            value={form.homepage_heading}
            onChange={(e) =>
              setForm((p) => ({ ...p, homepage_heading: e.target.value }))
            }
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8]"
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
            Homepage Description
          </label>
          <textarea
            rows={2}
            value={form.homepage_description}
            onChange={(e) =>
              setForm((p) => ({ ...p, homepage_description: e.target.value }))
            }
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8]"
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
            Restaurant Introduction
          </label>
          <textarea
            rows={3}
            value={form.restaurant_intro}
            onChange={(e) =>
              setForm((p) => ({ ...p, restaurant_intro: e.target.value }))
            }
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8]"
          />
        </div>
      </div>
    </form>
  );
}
