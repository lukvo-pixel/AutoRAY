import { useBannerNotification } from "@/contexts/notification-banner-context";
import { NotificationBanner } from "@/components/notification-banner";

export function NotificationBannersContainer() {
  const { notifications, removeBannerNotification } = useBannerNotification();

  return (
    <div className="fixed top-6 right-6 z-[10000] space-y-3 pointer-events-none">
      {notifications.map((notification) => (
        <div key={notification.id} className="pointer-events-auto animate-slide-in-right">
          <NotificationBanner
            notification={notification}
            onDismiss={removeBannerNotification}
          />
        </div>
      ))}
    </div>
  );
}
