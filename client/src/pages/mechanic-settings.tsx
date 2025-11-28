import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Settings, Save, CheckCircle2, AlertCircle, Upload, Eye, Lock,
  CreditCard, Bell, Key, Trash2, EyeOff, Clock, Calendar,
  Phone as PhoneIcon, Mail, MapPin, Globe, ImageIcon, FileText, DollarSign,
} from "lucide-react";
import type { BusinessSettings } from "@shared/schema";
import { ServiceCatalogManager } from "./service-catalog";

const TIMEZONES = [
  "America/New_York", "America/Chicago", "America/Denver",
  "America/Los_Angeles", "America/Anchorage", "America/Honolulu",
  "Europe/London", "Europe/Paris", "Europe/Berlin", "Asia/Tokyo",
  "Asia/Shanghai", "Australia/Sydney", "UTC",
];

export default function MechanicSettingsPage() {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const { data: settings, isLoading } = useQuery<BusinessSettings>({
    queryKey: ["/api/mechanic/settings"],
    queryFn: async () => {
      const response = await fetch("/api/mechanic/settings");
      if (!response.ok) throw new Error("Failed to load settings");
      return response.json();
    },
  });

  const [formData, setFormData] = useState<Partial<BusinessSettings>>(
    settings || {}
  );

  // Update form when settings load
  const [prevSettings, setPrevSettings] = useState(settings);
  if (settings && settings !== prevSettings) {
    setPrevSettings(settings);
    setFormData(settings);
  }

  const updateSettingsMutation = useMutation({
    mutationFn: async (data: Partial<BusinessSettings>) => {
      return apiRequest("/api/mechanic/settings", "PUT", data);
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Settings saved successfully", variant: "default" });
      queryClient.invalidateQueries({ queryKey: ["/api/mechanic/settings"] });
    },
    onError: (error) => {
      toast({ title: "Error", description: "Failed to save settings", variant: "destructive" });
    },
  });

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateSettingsMutation.mutateAsync(formData);
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = (field: "logoUrl" | "bannerUrl", file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const preview = e.target?.result as string;
      if (field === "logoUrl") {
        setLogoPreview(preview);
        handleInputChange(field, preview);
      } else {
        setBannerPreview(preview);
        handleInputChange(field, preview);
      }
    };
    reader.readAsDataURL(file);
  };

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-12 bg-muted rounded-lg" />
          <div className="h-64 bg-muted rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <Settings className="h-8 w-8 text-cyan-400" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              Business Settings
            </h1>
          </div>
          <p className="text-slate-400">Manage your business profile and operational preferences</p>
        </div>

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:grid-cols-5 gap-1 bg-slate-800/50 border border-slate-700 p-1 rounded-lg">
            <TabsTrigger value="profile" className="text-xs md:text-sm">Profile</TabsTrigger>
            <TabsTrigger value="operations" className="text-xs md:text-sm">Operations</TabsTrigger>
            <TabsTrigger value="booking" className="text-xs md:text-sm">Booking</TabsTrigger>
            <TabsTrigger value="pricing" className="text-xs md:text-sm">Pricing</TabsTrigger>
            <TabsTrigger value="payment" className="text-xs md:text-sm">Payment</TabsTrigger>
            <TabsTrigger value="security" className="hidden lg:inline-flex text-xs md:text-sm">Security</TabsTrigger>
          </TabsList>

          {/* PROFILE TAB */}
          <TabsContent value="profile" className="space-y-6">
            {/* Logo & Banner */}
            <Card className="p-6 bg-slate-900/50 border-slate-700 backdrop-blur">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-cyan-300">
                <ImageIcon className="h-5 w-5" /> Branding
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                {/* Logo */}
                <div>
                  <Label className="text-slate-300 mb-2 block">Logo</Label>
                  {(logoPreview || formData.logoUrl) && (
                    <div className="mb-3 w-24 h-24 rounded-lg bg-slate-800 p-2 border border-slate-600 flex items-center justify-center overflow-hidden">
                      <img src={logoPreview || formData.logoUrl} alt="Logo" className="w-full h-full object-contain" />
                    </div>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => logoInputRef.current?.click()}
                    className="w-full border-slate-600"
                    data-testid="button-upload-logo"
                  >
                    <Upload className="h-4 w-4 mr-2" /> Upload Logo
                  </Button>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => e.target.files?.[0] && handleFileUpload("logoUrl", e.target.files[0])}
                  />
                </div>

                {/* Banner */}
                <div>
                  <Label className="text-slate-300 mb-2 block">Banner</Label>
                  {(bannerPreview || formData.bannerUrl) && (
                    <div className="mb-3 w-full h-24 rounded-lg bg-slate-800 border border-slate-600 overflow-hidden">
                      <img src={bannerPreview || formData.bannerUrl} alt="Banner" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => bannerInputRef.current?.click()}
                    className="w-full border-slate-600"
                    data-testid="button-upload-banner"
                  >
                    <Upload className="h-4 w-4 mr-2" /> Upload Banner
                  </Button>
                  <input
                    ref={bannerInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => e.target.files?.[0] && handleFileUpload("bannerUrl", e.target.files[0])}
                  />
                </div>
              </div>
            </Card>

            {/* Business Info */}
            <Card className="p-6 bg-slate-900/50 border-slate-700 backdrop-blur">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-cyan-300">
                <FileText className="h-5 w-5" /> Business Information
              </h2>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="businessName" className="text-slate-300">Business Name</Label>
                  <Input
                    id="businessName"
                    value={formData.businessName || ""}
                    onChange={(e) => handleInputChange("businessName", e.target.value)}
                    className="bg-slate-800 border-slate-600 text-white mt-1"
                    data-testid="input-business-name"
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="ownerName" className="text-slate-300">Owner Name</Label>
                    <Input
                      id="ownerName"
                      value={formData.ownerName || ""}
                      onChange={(e) => handleInputChange("ownerName", e.target.value)}
                      className="bg-slate-800 border-slate-600 text-white mt-1"
                      data-testid="input-owner-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone" className="text-slate-300">
                      <PhoneIcon className="h-4 w-4 inline mr-1" /> Phone
                    </Label>
                    <Input
                      id="phone"
                      value={formData.phone || ""}
                      onChange={(e) => handleInputChange("phone", e.target.value)}
                      className="bg-slate-800 border-slate-600 text-white mt-1"
                      data-testid="input-phone"
                    />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="businessEmail" className="text-slate-300">
                      <Mail className="h-4 w-4 inline mr-1" /> Business Email
                    </Label>
                    <Input
                      id="businessEmail"
                      type="email"
                      value={formData.businessEmail || ""}
                      onChange={(e) => handleInputChange("businessEmail", e.target.value)}
                      className="bg-slate-800 border-slate-600 text-white mt-1"
                      data-testid="input-business-email"
                    />
                  </div>
                  <div>
                    <Label htmlFor="website" className="text-slate-300">
                      <Globe className="h-4 w-4 inline mr-1" /> Website
                    </Label>
                    <Input
                      id="website"
                      value={formData.website || ""}
                      onChange={(e) => handleInputChange("website", e.target.value)}
                      className="bg-slate-800 border-slate-600 text-white mt-1"
                      placeholder="https://"
                      data-testid="input-website"
                    />
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* OPERATIONS TAB */}
          <TabsContent value="operations" className="space-y-6">
            <Card className="p-6 bg-slate-900/50 border-slate-700 backdrop-blur">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-cyan-300">
                <Clock className="h-5 w-5" /> Service Preferences
              </h2>
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="duration" className="text-slate-300">Default Service Duration (minutes)</Label>
                    <Input
                      id="duration"
                      type="number"
                      min="15"
                      max="480"
                      value={formData.defaultServiceDuration || 60}
                      onChange={(e) => handleInputChange("defaultServiceDuration", parseInt(e.target.value))}
                      className="bg-slate-800 border-slate-600 text-white mt-1"
                      data-testid="input-service-duration"
                    />
                  </div>
                  <div>
                    <Label htmlFor="buffer" className="text-slate-300">Appointment Buffer</Label>
                    <Select value={formData.appointmentBufferTime || "30"} onValueChange={(v) => handleInputChange("appointmentBufferTime", v)}>
                      <SelectTrigger className="bg-slate-800 border-slate-600 text-white mt-1" data-testid="select-buffer-time">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="15">15 minutes</SelectItem>
                        <SelectItem value="30">30 minutes</SelectItem>
                        <SelectItem value="60">60 minutes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="maxBookings" className="text-slate-300">Max Daily Bookings</Label>
                    <Input
                      id="maxBookings"
                      type="number"
                      min="1"
                      max="100"
                      value={formData.maxDailyBookings || 10}
                      onChange={(e) => handleInputChange("maxDailyBookings", parseInt(e.target.value))}
                      className="bg-slate-800 border-slate-600 text-white mt-1"
                      data-testid="input-max-bookings"
                    />
                  </div>
                  <div>
                    <Label htmlFor="timezone" className="text-slate-300">Timezone</Label>
                    <Select value={formData.timezone || "America/New_York"} onValueChange={(v) => handleInputChange("timezone", v)}>
                      <SelectTrigger className="bg-slate-800 border-slate-600 text-white mt-1" data-testid="select-timezone">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TIMEZONES.map((tz) => (
                          <SelectItem key={tz} value={tz}>{tz}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* BOOKING TAB */}
          <TabsContent value="booking" className="space-y-6">
            <Card className="p-6 bg-slate-900/50 border-slate-700 backdrop-blur">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-cyan-300">
                <Calendar className="h-5 w-5" /> Booking Settings
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg bg-slate-800/50 border border-slate-700">
                  <div>
                    <p className="font-semibold text-white">Same-Day Bookings</p>
                    <p className="text-sm text-slate-400">Allow customers to book same-day appointments</p>
                  </div>
                  <Switch
                    checked={formData.sameDayBookingsEnabled !== false}
                    onCheckedChange={(v) => handleInputChange("sameDayBookingsEnabled", v)}
                    data-testid="toggle-same-day-bookings"
                  />
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg bg-slate-800/50 border border-slate-700">
                  <div>
                    <p className="font-semibold text-white">Auto-Confirmation</p>
                    <p className="text-sm text-slate-400">Automatically approve bookings without manual review</p>
                  </div>
                  <Switch
                    checked={formData.autoConfirmationEnabled || false}
                    onCheckedChange={(v) => handleInputChange("autoConfirmationEnabled", v)}
                    data-testid="toggle-auto-confirmation"
                  />
                </div>
              </div>
            </Card>

            {/* Notifications */}
            <Card className="p-6 bg-slate-900/50 border-slate-700 backdrop-blur">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-cyan-300">
                <Bell className="h-5 w-5" /> Notification Preferences
              </h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 border border-slate-700">
                  <span className="text-white">SMS Alerts</span>
                  <Switch
                    checked={formData.notificationPreferences?.sms !== false}
                    onCheckedChange={(v) =>
                      handleInputChange("notificationPreferences", {
                        ...formData.notificationPreferences,
                        sms: v,
                      })
                    }
                    data-testid="toggle-sms-notifications"
                  />
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 border border-slate-700">
                  <span className="text-white">Email Alerts</span>
                  <Switch
                    checked={formData.notificationPreferences?.email !== false}
                    onCheckedChange={(v) =>
                      handleInputChange("notificationPreferences", {
                        ...formData.notificationPreferences,
                        email: v,
                      })
                    }
                    data-testid="toggle-email-notifications"
                  />
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 border border-slate-700">
                  <span className="text-white">Push Notifications</span>
                  <Switch
                    checked={formData.notificationPreferences?.push !== false}
                    onCheckedChange={(v) =>
                      handleInputChange("notificationPreferences", {
                        ...formData.notificationPreferences,
                        push: v,
                      })
                    }
                    data-testid="toggle-push-notifications"
                  />
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* PRICING TAB */}
          <TabsContent value="pricing" className="space-y-6">
            <ServiceCatalogManager />
          </TabsContent>

          {/* PAYMENT TAB */}
          <TabsContent value="payment" className="space-y-6">
            <Card className="p-6 bg-slate-900/50 border-slate-700 backdrop-blur">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-cyan-300">
                <CreditCard className="h-5 w-5" /> Payment Methods
              </h2>
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-white font-semibold">Stripe Account</span>
                    <Badge variant={formData.stripeAccountId ? "default" : "secondary"}>
                      {formData.stripeAccountId ? "Connected" : "Not Connected"}
                    </Badge>
                  </div>
                  {formData.stripeAccountId ? (
                    <p className="text-sm text-slate-400">{formData.stripeAccountId}</p>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-cyan-500/50"
                      data-testid="button-connect-stripe"
                    >
                      Connect Stripe
                    </Button>
                  )}
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg bg-slate-800/50 border border-slate-700">
                  <div>
                    <p className="font-semibold text-white">Automatic Invoicing</p>
                    <p className="text-sm text-slate-400">Automatically generate invoices after service completion</p>
                  </div>
                  <Switch
                    checked={formData.invoiceAutomationEnabled || false}
                    onCheckedChange={(v) => handleInputChange("invoiceAutomationEnabled", v)}
                    data-testid="toggle-invoice-automation"
                  />
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* SECURITY TAB (on smaller screens via separate handling) */}
          <TabsContent value="security" className="space-y-6">
            <Card className="p-6 bg-slate-900/50 border-slate-700 backdrop-blur">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-cyan-300">
                <Lock className="h-5 w-5" /> Security
              </h2>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="password" className="text-slate-300">Change Password</Label>
                  <div className="relative mt-1">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter new password"
                      className="bg-slate-800 border-slate-600 text-white pr-10"
                      data-testid="input-password"
                    />
                    <button
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                      data-testid="button-toggle-password-visibility"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg bg-slate-800/50 border border-slate-700">
                  <div>
                    <p className="font-semibold text-white">Two-Factor Authentication</p>
                    <p className="text-sm text-slate-400">Secure your account with 2FA</p>
                  </div>
                  <Switch data-testid="toggle-2fa" />
                </div>

                <div>
                  <Label className="text-slate-300 flex items-center gap-2">
                    <Key className="h-4 w-4" /> API Key
                  </Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      type="password"
                      value="••••••••••••••••"
                      readOnly
                      className="bg-slate-800 border-slate-600 text-white"
                      data-testid="input-api-key"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-slate-600"
                      data-testid="button-generate-api-key"
                    >
                      Generate
                    </Button>
                  </div>
                </div>

                <Button
                  variant="destructive"
                  className="w-full"
                  data-testid="button-delete-account"
                >
                  <Trash2 className="h-4 w-4 mr-2" /> Delete Account
                </Button>
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Save Button */}
        <div className="flex gap-3 sticky bottom-6">
          <Button
            onClick={handleSave}
            disabled={isSaving || updateSettingsMutation.isPending}
            className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold py-6 rounded-lg"
            data-testid="button-save-settings"
          >
            {updateSettingsMutation.isPending ? (
              <>Saving...</>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" /> Save Changes
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
