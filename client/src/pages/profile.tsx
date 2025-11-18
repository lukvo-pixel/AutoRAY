import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateProfileSchema, type UpdateProfile, type User } from "@shared/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Loader2, User as UserIcon, Phone, Calendar, FileText, Mail, Instagram, Twitter, MapPin, Camera, CheckCircle2, Upload } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { ObjectUploader } from "@/components/ObjectUploader";
import type { UploadResult, Meta, Body } from "@uppy/core";

export default function Profile() {
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);

  const { data: user, isLoading } = useQuery<User>({
    queryKey: ["/api/profile"],
  });

  const handleGetUploadParameters = async () => {
    try {
      setIsUploading(true);
      
      const response = await fetch("/api/profile/picture/upload-url", {
        method: "POST",
        credentials: "include",
      });
      
      if (!response.ok) {
        setIsUploading(false);
        throw new Error(`Failed to get upload URL: ${response.status}`);
      }
      
      const data = await response.json();
      
      return {
        method: "PUT" as const,
        url: data.uploadURL,
      };
    } catch (error) {
      setIsUploading(false);
      toast({
        title: "Upload Error",
        description: "Failed to initialize upload. Please check your connection.",
        variant: "destructive",
      });
      throw error;
    }
  };

  const handleUploadComplete = async (result: UploadResult<Meta, Body>) => {
    try {
      const uploadedFile = result.successful?.[0];
      if (!uploadedFile?.uploadURL) {
        throw new Error("No upload URL found");
      }

      const response = await fetch("/api/profile/picture", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileImageUrl: uploadedFile.uploadURL }),
      });

      if (!response.ok) {
        throw new Error("Failed to update profile picture");
      }

      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });

      toast({
        title: "Success",
        description: "Profile picture updated successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update profile picture",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const updateProfileMutation = useMutation({
    mutationFn: async (data: UpdateProfile) => {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) {
        throw new Error("Failed to update profile");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Profile updated",
        description: "Your profile has been updated successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update profile",
        variant: "destructive",
      });
    },
  });

  const form = useForm<UpdateProfile>({
    resolver: zodResolver(updateProfileSchema),
    values: user ? {
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      phoneNumber: user.phoneNumber || "",
      workEmail: user.workEmail || "",
      instagram: user.instagram || "",
      twitter: user.twitter || "",
      location: user.location || "",
      birthday: user.birthday ? format(new Date(user.birthday), "yyyy-MM-dd") : "",
      bio: user.bio || "",
    } : undefined,
  });

  const onSubmit = (data: UpdateProfile) => {
    // Convert empty strings to undefined to allow clearing fields
    const cleanedData = {
      ...data,
      phoneNumber: data.phoneNumber === "" ? undefined : data.phoneNumber,
      workEmail: data.workEmail === "" ? undefined : data.workEmail,
      instagram: data.instagram === "" ? undefined : data.instagram,
      twitter: data.twitter === "" ? undefined : data.twitter,
      location: data.location === "" ? undefined : data.location,
      birthday: data.birthday === "" ? undefined : data.birthday,
      bio: data.bio === "" ? undefined : data.bio,
    };
    updateProfileMutation.mutate(cleanedData);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container max-w-4xl mx-auto p-6 space-y-6">
      {/* LinkedIn-style Profile Header */}
      <Card className="overflow-hidden">
        {/* Cover Background */}
        <div className="relative h-32 bg-gradient-to-br from-primary/20 via-purple-500/10 to-primary/20">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent" />
        </div>
        
        {/* Profile Section */}
        <CardContent className="relative -mt-16 pb-6">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-end">
            {/* Profile Picture */}
            <div className="relative group">
              <Avatar className="h-32 w-32 ring-4 ring-background border-2 border-primary/20">
                <AvatarImage 
                  src={user?.profileImageUrl || undefined} 
                  className="object-cover"
                />
                <AvatarFallback className="bg-primary/10 text-primary text-4xl font-bold">
                  {user?.firstName?.charAt(0) || user?.email?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
              
              {/* Verified Badge */}
              {user?.profileImageUrl && (
                <div className="absolute -bottom-1 -right-1 bg-background rounded-full p-1">
                  <CheckCircle2 className="h-6 w-6 text-primary fill-primary/20" />
                </div>
              )}
              
              {/* Upload Button Overlay */}
              <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                {isUploading ? (
                  <Loader2 className="h-8 w-8 text-white animate-spin" />
                ) : (
                  <Camera className="h-8 w-8 text-white" />
                )}
              </div>
            </div>
            
            {/* User Info */}
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold" data-testid="text-profile-name">
                  {user?.firstName && user?.lastName
                    ? `${user.firstName} ${user.lastName}`
                    : user?.firstName || "Your Name"}
                </h1>
                {user?.profileImageUrl && (
                  <Badge variant="outline" className="gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    Verified
                  </Badge>
                )}
                {user?.role === "founder" && (
                  <Badge className="gap-1 bg-gradient-to-r from-primary to-purple-500 text-white border-none">
                    <span className="text-lg">👑</span>
                    Founder
                  </Badge>
                )}
              </div>
              
              {user?.bio && (
                <p className="text-muted-foreground" data-testid="text-profile-bio">
                  {user.bio}
                </p>
              )}
              
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                {user?.location && (
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    <span>{user.location}</span>
                  </div>
                )}
                {user?.email && (
                  <div className="flex items-center gap-1">
                    <Mail className="h-4 w-4" />
                    <span>{user.email}</span>
                  </div>
                )}
              </div>
              
              <div className="flex items-center gap-2 pt-2">
                <ObjectUploader
                  maxNumberOfFiles={1}
                  maxFileSize={5 * 1024 * 1024} // 5MB
                  allowedFileTypes={["image/*"]}
                  onGetUploadParameters={handleGetUploadParameters}
                  onComplete={handleUploadComplete}
                  buttonVariant="outline"
                  buttonClassName="h-9"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {user?.profileImageUrl ? "Change Picture" : "Upload Picture"}
                </ObjectUploader>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profile Form */}
      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>
            Update your profile details below. Adding contact info helps other car enthusiasts connect with you about your reels and builds.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <div className="flex items-center gap-2">
                          <UserIcon className="h-4 w-4" />
                          First Name
                        </div>
                      </FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="John" 
                          {...field} 
                          data-testid="input-first-name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <div className="flex items-center gap-2">
                          <UserIcon className="h-4 w-4" />
                          Last Name
                        </div>
                      </FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Doe" 
                          {...field} 
                          data-testid="input-last-name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4" />
                          Phone Number
                        </div>
                      </FormLabel>
                      <FormControl>
                        <Input 
                          type="tel"
                          placeholder="+1 (555) 123-4567" 
                          {...field} 
                          data-testid="input-phone"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="workEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          Work Email
                        </div>
                      </FormLabel>
                      <FormControl>
                        <Input 
                          type="email"
                          placeholder="work@example.com" 
                          {...field} 
                          data-testid="input-work-email"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="instagram"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <div className="flex items-center gap-2">
                          <Instagram className="h-4 w-4" />
                          Instagram Username
                        </div>
                      </FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="@username" 
                          {...field} 
                          data-testid="input-instagram"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="twitter"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <div className="flex items-center gap-2">
                          <Twitter className="h-4 w-4" />
                          Twitter/X Username
                        </div>
                      </FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="@username" 
                          {...field} 
                          data-testid="input-twitter"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          Location
                        </div>
                      </FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="City, State/Country" 
                          {...field} 
                          data-testid="input-location"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="birthday"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          Birthday
                        </div>
                      </FormLabel>
                      <FormControl>
                        <Input 
                          type="date"
                          {...field}
                          value={field.value instanceof Date ? format(field.value, "yyyy-MM-dd") : field.value}
                          data-testid="input-birthday"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="bio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        Bio
                      </div>
                    </FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Tell us about yourself..." 
                        className="resize-none min-h-[100px]"
                        {...field} 
                        data-testid="input-bio"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex items-center justify-between pt-4 border-t">
                <div className="text-sm text-muted-foreground">
                  {user?.email && (
                    <p data-testid="text-email">Email: {user.email}</p>
                  )}
                </div>
                <Button 
                  type="submit" 
                  disabled={updateProfileMutation.isPending}
                  data-testid="button-save-profile"
                >
                  {updateProfileMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
