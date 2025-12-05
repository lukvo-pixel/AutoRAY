import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ChevronRight, Settings, Lock, Eye, CreditCard, AlertTriangle, User, Shield, Lock as LockIcon } from "lucide-react";

interface SettingsState {
  saveLoginInfo: boolean;
  privateAccount: boolean;
  activityStatus: boolean;
}

export function SettingsDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(typeof window !== "undefined" && window.innerWidth >= 1024);
  const [, navigate] = useLocation();
  const [settings, setSettings] = useState<SettingsState>({
    saveLoginInfo: true,
    privateAccount: false,
    activityStatus: true,
  });

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSetting = (key: keyof SettingsState) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSettingClick = (label: string) => {
    setIsOpen(false);
    navigate("/settings");
  };

  const SettingsContent = () => (
    <div className="space-y-1">
      {/* Account Section */}
      <div className="px-2 py-4 border-b border-blue-500/20">
        <h3 className="text-xs font-semibold text-blue-300 uppercase tracking-wider mb-3">Account</h3>
        <div className="space-y-1">
          <SettingItem
            icon={User}
            label="Account Information"
            onClickHandler={() => handleSettingClick("Account Information")}
          />
          <SettingItem
            icon={Lock}
            label="Password"
            onClickHandler={() => handleSettingClick("Password")}
          />
          <SettingItem
            icon={LockIcon}
            label="Passkey"
            subtitle="Create a passkey to log in with Face ID or Touch ID. Passkeys are safer than passwords."
            onClickHandler={() => handleSettingClick("Passkey")}
          />
          <SettingItem
            icon={Shield}
            label="2-Step Verification"
            onClickHandler={() => handleSettingClick("2-Step Verification")}
          />
          <SettingItem
            icon={User}
            label="Manage Devices"
            onClickHandler={() => handleSettingClick("Manage Devices")}
          />
        </div>
      </div>

      {/* Security Section */}
      <div className="px-2 py-4 border-b border-blue-500/20">
        <h3 className="text-xs font-semibold text-blue-300 uppercase tracking-wider mb-3">Security</h3>
        <div className="space-y-1">
          <SettingItem
            icon={AlertTriangle}
            label="Security Alerts"
            onClickHandler={() => handleSettingClick("Security Alerts")}
          />
          <SettingItem
            icon={Shield}
            label="Security Checkup"
            onClickHandler={() => handleSettingClick("Security Checkup")}
          />
          <SettingItemWithToggle
            icon={Lock}
            label="Save Login Info"
            value={settings.saveLoginInfo}
            onChange={() => toggleSetting("saveLoginInfo")}
          />
        </div>
      </div>

      {/* Privacy Section */}
      <div className="px-2 py-4 border-b border-blue-500/20">
        <h3 className="text-xs font-semibold text-blue-300 uppercase tracking-wider mb-3">Privacy</h3>
        <div className="space-y-1">
          <SettingItemWithToggle
            icon={Eye}
            label="Private Account"
            value={settings.privateAccount}
            onChange={() => toggleSetting("privateAccount")}
          />
          <SettingItemWithToggle
            icon={Eye}
            label="Activity Status"
            value={settings.activityStatus}
            onChange={() => toggleSetting("activityStatus")}
          />
          <SettingItem
            icon={User}
            label="Suggest Your Account to Others"
            onClickHandler={() => handleSettingClick("Suggest Your Account to Others")}
          />
          <SettingItem
            icon={User}
            label="Sync Contacts & Facebook Friends"
            onClickHandler={() => handleSettingClick("Sync Contacts & Facebook Friends")}
          />
        </div>
      </div>

      {/* Membership Section */}
      <div className="px-2 py-4 border-b border-blue-500/20">
        <h3 className="text-xs font-semibold text-blue-300 uppercase tracking-wider mb-3">Membership</h3>
        <div className="space-y-1">
          <SettingItem
            icon={CreditCard}
            label="Manage Membership"
            onClickHandler={() => handleSettingClick("Manage Membership")}
          />
          <SettingItem
            icon={CreditCard}
            label="Payment Settings"
            onClickHandler={() => handleSettingClick("Payment Settings")}
          />
        </div>
      </div>

      {/* Danger Zone Section */}
      <div className="px-2 py-4">
        <h3 className="text-xs font-semibold text-red-400 uppercase tracking-wider mb-3">Danger Zone</h3>
        <div className="space-y-1">
          <SettingItem
            icon={AlertTriangle}
            label="Deactivate or Delete Account"
            isDangerous
            onClickHandler={() => handleSettingClick("Deactivate or Delete Account")}
          />
        </div>
      </div>
    </div>
  );

  return (
    <>
      <Button
        size="icon"
        variant="ghost"
        className="navbar-icon relative group cursor-pointer transition-all duration-300 hover:text-blue-400"
        onClick={() => setIsOpen(true)}
        data-testid="button-settings"
      >
        <Settings className="h-5 w-5" />
        <span className="absolute inset-0 rounded-full bg-blue-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </Button>

      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent
          side={isDesktop ? "right" : "bottom"}
          className="w-full sm:max-w-sm max-h-[90vh] sm:max-h-screen bg-gradient-to-b from-slate-900/95 via-slate-900/90 to-slate-950/95 backdrop-blur-2xl border border-blue-500/30 overflow-y-auto"
        >
          <SheetHeader className="border-b border-blue-500/20 pb-4">
            <SheetTitle className="text-white text-xl font-bold">Settings</SheetTitle>
          </SheetHeader>
          <SettingsContent />
        </SheetContent>
      </Sheet>
    </>
  );
}

interface SettingItemProps {
  icon: any;
  label: string;
  subtitle?: string;
  isDangerous?: boolean;
  onClickHandler: () => void;
}

function SettingItem({ icon: Icon, label, subtitle, isDangerous, onClickHandler }: SettingItemProps) {
  return (
    <button
      onClick={onClickHandler}
      className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 ${
        isDangerous
          ? "hover:bg-red-500/20 hover:border-red-500/50 border border-red-500/20"
          : "hover:bg-blue-500/15 hover:border-blue-500/40 border border-transparent"
      }`}
      data-testid={`button-setting-${label.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <div className="flex items-center gap-3 flex-1">
        <Icon className={`h-5 w-5 flex-shrink-0 ${isDangerous ? "text-red-400" : "text-blue-300"}`} />
        <div className="text-left">
          <p className={`text-sm font-medium ${isDangerous ? "text-red-300" : "text-white"}`}>{label}</p>
          {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
        </div>
      </div>
      <ChevronRight className={`h-5 w-5 flex-shrink-0 ${isDangerous ? "text-red-400" : "text-blue-300"}`} />
    </button>
  );
}

interface SettingItemWithToggleProps {
  icon: any;
  label: string;
  value: boolean;
  onChange: () => void;
}

function SettingItemWithToggle({ icon: Icon, label, value, onChange }: SettingItemWithToggleProps) {
  return (
    <div
      className="w-full flex items-center justify-between px-4 py-3 rounded-lg hover:bg-blue-500/15 hover:border-blue-500/40 border border-transparent transition-all duration-200"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center gap-3 flex-1">
        <Icon className="h-5 w-5 flex-shrink-0 text-blue-300" />
        <p className="text-sm font-medium text-white">{label}</p>
      </div>
      <Switch checked={value} onCheckedChange={onChange} data-testid={`toggle-${label.toLowerCase().replace(/\s+/g, "-")}`} />
    </div>
  );
}
