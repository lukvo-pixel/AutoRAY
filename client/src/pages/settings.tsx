import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ChevronRight, Lock, Eye, Bell, Shield, Smartphone, AlertTriangle, Zap, Users, Link2, CreditCard, DollarSign } from "lucide-react";

export default function Settings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [saveLoginInfo, setSaveLoginInfo] = useState(true);
  const [privateAccount, setPrivateAccount] = useState(false);
  const [activityStatus, setActivityStatus] = useState(true);
  const [twoStepEnabled, setTwoStepEnabled] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handlePasswordChange = () => {
    if (!newPassword || !confirmPassword) {
      toast({ title: "Error", description: "Please fill in all fields", variant: "destructive" });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ title: "Error", description: "Passwords do not match", variant: "destructive" });
      return;
    }
    toast({ title: "Success", description: "Password updated successfully" });
    setShowPasswordDialog(false);
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleTwoStep = () => {
    setTwoStepEnabled(!twoStepEnabled);
    toast({
      title: twoStepEnabled ? "2-Step Disabled" : "2-Step Enabled",
      description: twoStepEnabled ? "2-step verification has been disabled" : "2-step verification has been enabled",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
          <p className="text-slate-400">Manage your account and preferences</p>
        </div>

        {/* ACCOUNT SECTION */}
        <div className="space-y-6 mb-8">
          <div>
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <span className="text-cyan-400">ACCOUNT</span>
            </h2>

            {/* Account Information */}
            <Card 
              className="bg-slate-800/50 border-slate-700/50 mb-3 cursor-pointer hover-elevate" 
              data-testid="button-account-info"
              onClick={() => navigate("/profile")}
            >
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-cyan-400" />
                  <div>
                    <p className="font-medium text-white">Account Information</p>
                    <p className="text-sm text-slate-400">{user?.username || "Manage your profile"}</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-500" />
              </CardContent>
            </Card>

            {/* Password */}
            <Card className="bg-slate-800/50 border-slate-700/50 mb-3 cursor-pointer hover-elevate" onClick={() => setShowPasswordDialog(true)} data-testid="button-password-section">
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Lock className="w-5 h-5 text-cyan-400" />
                  <div>
                    <p className="font-medium text-white">Password</p>
                    <p className="text-sm text-slate-400">Change your password</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-500" />
              </CardContent>
            </Card>

            {/* Paskey */}
            <Card className="bg-slate-800/50 border-slate-700/50 mb-3" data-testid="card-paskey">
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Smartphone className="w-5 h-5 text-cyan-400" />
                  <div>
                    <p className="font-medium text-white">Paskey</p>
                    <p className="text-sm text-slate-400">Create a paskey to sign in with Face ID or Touch ID</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-500" />
              </CardContent>
            </Card>

            {/* 2-Step Notification */}
            <Card className="bg-slate-800/50 border-slate-700/50 mb-3 cursor-pointer hover-elevate" onClick={handleTwoStep} data-testid="button-2step-section">
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 text-cyan-400" />
                  <div>
                    <p className="font-medium text-white">2-Step Notification</p>
                    <p className="text-sm text-slate-400">{twoStepEnabled ? "Enabled" : "Add an extra layer of security"}</p>
                  </div>
                </div>
                <Switch checked={twoStepEnabled} onCheckedChange={setTwoStepEnabled} data-testid="toggle-2step" />
              </CardContent>
            </Card>

            {/* Manage Devices */}
            <Card className="bg-slate-800/50 border-slate-700/50" data-testid="card-devices">
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Smartphone className="w-5 h-5 text-cyan-400" />
                  <div>
                    <p className="font-medium text-white">Manage Devices</p>
                    <p className="text-sm text-slate-400">View and manage your connected devices</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-500" />
              </CardContent>
            </Card>
          </div>

          <Separator className="bg-slate-700/50" />
        </div>

        {/* SECURITY SECTION */}
        <div className="space-y-6 mb-8">
          <div>
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <span className="text-cyan-400">SECURITY</span>
            </h2>

            {/* Security Alerts */}
            <Card className="bg-slate-800/50 border-slate-700/50 mb-3" data-testid="card-security-alerts">
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                  <div>
                    <p className="font-medium text-white">Security Alerts</p>
                    <p className="text-sm text-slate-400">Get notified of suspicious activity</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-500" />
              </CardContent>
            </Card>

            {/* Security Checkup */}
            <Card className="bg-slate-800/50 border-slate-700/50 mb-3" data-testid="card-security-checkup">
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Shield className="w-5 h-5 text-green-400" />
                  <div>
                    <p className="font-medium text-white">Security Checkup</p>
                    <p className="text-sm text-slate-400">Review your security settings</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-500" />
              </CardContent>
            </Card>

            {/* Save Login Info */}
            <Card className="bg-slate-800/50 border-slate-700/50" data-testid="card-save-login">
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Lock className="w-5 h-5 text-cyan-400" />
                  <div>
                    <p className="font-medium text-white">Save Login Info</p>
                    <p className="text-sm text-slate-400">{saveLoginInfo ? "Enabled" : "Remember this device"}</p>
                  </div>
                </div>
                <Switch checked={saveLoginInfo} onCheckedChange={setSaveLoginInfo} data-testid="toggle-save-login" />
              </CardContent>
            </Card>
          </div>

          <Separator className="bg-slate-700/50" />
        </div>

        {/* PRIVACY SECTION */}
        <div className="space-y-6 mb-8">
          <div>
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <span className="text-cyan-400">PRIVACY</span>
            </h2>

            {/* Private Account */}
            <Card className="bg-slate-800/50 border-slate-700/50 mb-3" data-testid="card-private-account">
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Eye className="w-5 h-5 text-cyan-400" />
                  <div>
                    <p className="font-medium text-white">Private Account</p>
                    <p className="text-sm text-slate-400">{privateAccount ? "Only approved followers can see your activity" : "Make your account private"}</p>
                  </div>
                </div>
                <Switch checked={privateAccount} onCheckedChange={setPrivateAccount} data-testid="toggle-private-account" />
              </CardContent>
            </Card>

            {/* Activity Status */}
            <Card className="bg-slate-800/50 border-slate-700/50 mb-3" data-testid="card-activity-status">
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Zap className="w-5 h-5 text-yellow-400" />
                  <div>
                    <p className="font-medium text-white">Activity Status</p>
                    <p className="text-sm text-slate-400">{activityStatus ? "Visible" : "Let others see when you are online"}</p>
                  </div>
                </div>
                <Switch checked={activityStatus} onCheckedChange={setActivityStatus} data-testid="toggle-activity-status" />
              </CardContent>
            </Card>

            {/* Suggest Your Account to Others */}
            <Card className="bg-slate-800/50 border-slate-700/50 mb-3" data-testid="card-suggest-account">
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-cyan-400" />
                  <div>
                    <p className="font-medium text-white">Suggest Your Account to Others</p>
                    <p className="text-sm text-slate-400">Help others find your profile</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-500" />
              </CardContent>
            </Card>

            {/* Sync Contacts & Facebook Friends */}
            <Card className="bg-slate-800/50 border-slate-700/50" data-testid="card-sync-contacts">
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Link2 className="w-5 h-5 text-cyan-400" />
                  <div>
                    <p className="font-medium text-white">Sync Contacts & Facebook Friends</p>
                    <p className="text-sm text-slate-400">Connect with people you know</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-500" />
              </CardContent>
            </Card>
          </div>

          <Separator className="bg-slate-700/50" />
        </div>

        {/* MEMBERSHIP SECTION */}
        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <span className="text-cyan-400">MEMBERSHIP</span>
            </h2>

            {/* Membership Plan */}
            <Card 
              className="bg-slate-800/50 border-slate-700/50 mb-3 cursor-pointer hover-elevate" 
              data-testid="card-membership-plan"
              onClick={() => navigate("/membership")}
            >
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-cyan-400" />
                  <div>
                    <p className="font-medium text-white">Membership Plan</p>
                    <p className="text-sm text-slate-400">View or manage your membership plan.</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-500" />
              </CardContent>
            </Card>

            {/* Payment & Billing */}
            <Card 
              className="bg-slate-800/50 border-slate-700/50 cursor-pointer hover-elevate" 
              data-testid="card-payment-billing"
              onClick={() => navigate("/payment")}
            >
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <DollarSign className="w-5 h-5 text-cyan-400" />
                  <div>
                    <p className="font-medium text-white">Payment & Billing</p>
                    <p className="text-sm text-slate-400">Manage billing, invoices, and subscription payments.</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-500" />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Password Change Dialog */}
      <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <DialogContent className="bg-slate-800 border-slate-700" data-testid="dialog-password-change">
          <DialogHeader>
            <DialogTitle className="text-white">Change Password</DialogTitle>
            <DialogDescription className="text-slate-400">
              Enter a new password to secure your account
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="new-password" className="text-white">
                New Password
              </Label>
              <Input
                id="new-password"
                type="password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="bg-slate-700 border-slate-600 text-white placeholder-slate-500"
                data-testid="input-new-password"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm-password" className="text-white">
                Confirm Password
              </Label>
              <Input
                id="confirm-password"
                type="password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="bg-slate-700 border-slate-600 text-white placeholder-slate-500"
                data-testid="input-confirm-password"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowPasswordDialog(false)}
              className="border-slate-600 text-white hover:bg-slate-700"
              data-testid="button-cancel-password"
            >
              Cancel
            </Button>
            <Button
              onClick={handlePasswordChange}
              className="bg-cyan-600 hover:bg-cyan-700 text-white"
              data-testid="button-save-password"
            >
              Update Password
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
