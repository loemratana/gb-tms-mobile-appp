import type Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import type { AndroidSymbol, SFSymbol } from "expo-symbols";

/**
 * The app's icon vocabulary: Ionicons names, which every screen uses. `Icon` draws each name as the
 * platform's own glyph — an SF Symbol on iOS, a Material Symbol on Android — and falls back to the
 * Ionicon only for a name with no row here. `iconMap.test.ts` fails if a name used in the app is
 * missing, so every screen stays native.
 *
 * After adding or changing an `md` name, run `npm run icons:android` to refresh the glyph table.
 */
export type IconName = ComponentProps<typeof Ionicons>["name"];

export type PlatformGlyph = {
  /** SF Symbol for iOS. Use the `.fill` variant where the Ionicon is filled. */
  sf: SFSymbol;
  /** Material Symbol for Android (fonts.google.com/icons). */
  md: AndroidSymbol;
  /** Draw the Material Symbol filled (matches a `.fill` SF Symbol); outlined otherwise. */
  isFilled?: boolean;
  /**
   * Draw the rounded Ionicon on every platform instead of the SF / Material glyph — for icons that
   * should look the same everywhere (the stars of a rating).
   */
  isIoniconEverywhere?: boolean;
};

export const ICON_MAP: Partial<Record<IconName, PlatformGlyph>> = {
  // Navigation and actions
  add: { sf: "plus", md: "add" },
  "arrow-back": { sf: "chevron.left", md: "arrow_back" },
  "arrow-forward": { sf: "arrow.right", md: "arrow_forward" },
  "arrow-undo": { sf: "arrow.uturn.backward", md: "undo" },
  "arrow-undo-outline": { sf: "arrow.uturn.backward", md: "undo" },
  "chevron-back": { sf: "chevron.left", md: "chevron_left" },
  "chevron-forward": { sf: "chevron.right", md: "chevron_right" },
  "chevron-down": { sf: "chevron.down", md: "expand_more" },
  "chevron-up": { sf: "chevron.up", md: "expand_less" },
  close: { sf: "xmark", md: "close" },
  "close-circle": { sf: "xmark.circle.fill", md: "cancel", isFilled: true },
  checkmark: { sf: "checkmark", md: "check" },
  "create-outline": { sf: "square.and.pencil", md: "edit" },
  "trash-outline": { sf: "trash", md: "delete" },
  "search-outline": { sf: "magnifyingglass", md: "search" },
  refresh: { sf: "arrow.clockwise", md: "refresh" },
  "open-outline": { sf: "arrow.up.right.square", md: "open_in_new" },
  "ellipsis-horizontal": { sf: "ellipsis", md: "more_horiz" },
  "options-outline": { sf: "slider.horizontal.3", md: "tune" },
  "log-out-outline": { sf: "rectangle.portrait.and.arrow.right", md: "logout" },
  "log-in-outline": { sf: "rectangle.portrait.and.arrow.forward", md: "login" },
  send: { sf: "paperplane.fill", md: "send", isFilled: true },
  "paper-plane": { sf: "paperplane.fill", md: "send", isFilled: true },
  "paper-plane-outline": { sf: "paperplane", md: "send" },
  attach: { sf: "paperclip", md: "attach_file" },
  "share-social": { sf: "square.and.arrow.up", md: "share" },
  "stop-circle": { sf: "stop.circle.fill", md: "stop_circle", isFilled: true },
  code: { sf: "chevron.left.forwardslash.chevron.right", md: "code" },

  // Status and feedback
  alert: { sf: "exclamationmark", md: "priority_high" },
  "alert-circle": { sf: "exclamationmark.circle.fill", md: "error", isFilled: true },
  "alert-circle-outline": { sf: "exclamationmark.circle", md: "error" },
  "warning-outline": { sf: "exclamationmark.triangle", md: "warning" },
  information: { sf: "info", md: "info_i" },
  "information-circle": { sf: "info.circle.fill", md: "info", isFilled: true },
  "information-circle-outline": { sf: "info.circle", md: "info" },
  "checkmark-circle": { sf: "checkmark.circle.fill", md: "check_circle", isFilled: true },
  "checkmark-circle-outline": { sf: "checkmark.circle", md: "check_circle" },
  "checkmark-done": { sf: "checkmark.circle", md: "done_all" },
  "checkmark-done-outline": { sf: "checkmark.circle", md: "done_all" },
  "checkmark-done-circle-outline": { sf: "checkmark.circle", md: "task_alt" },
  "cloud-offline-outline": { sf: "icloud.slash", md: "cloud_off" },
  "hourglass-outline": { sf: "hourglass", md: "hourglass_empty" },
  "eye-outline": { sf: "eye", md: "visibility" },
  "eye-off-outline": { sf: "eye.slash", md: "visibility_off" },
  "lock-closed-outline": { sf: "lock", md: "lock" },
  "key-outline": { sf: "key", md: "key" },
  "shield-checkmark-outline": { sf: "checkmark.shield", md: "verified_user" },
  "shield-checkmark": { sf: "checkmark.shield.fill", md: "verified_user", isFilled: true },
  "notifications-outline": { sf: "bell", md: "notifications" },
  notifications: { sf: "bell.fill", md: "notifications", isFilled: true },
  "notifications-off-outline": { sf: "bell.slash", md: "notifications_off" },
  alarm: { sf: "alarm.fill", md: "alarm", isFilled: true },
  "alarm-outline": { sf: "alarm", md: "alarm" },
  star: { sf: "star.fill", md: "star", isFilled: true, isIoniconEverywhere: true },
  "star-outline": { sf: "star", md: "star", isIoniconEverywhere: true },
  "star-half": { sf: "star.leadinghalf.filled", md: "star_half", isFilled: true, isIoniconEverywhere: true },
  sparkles: { sf: "sparkles", md: "auto_awesome" },
  "ellipse-outline": { sf: "circle", md: "radio_button_unchecked" },

  // Domain objects
  "business-outline": { sf: "building.2", md: "domain" },
  business: { sf: "building.2.fill", md: "domain", isFilled: true },
  "briefcase-outline": { sf: "briefcase", md: "work" },
  flag: { sf: "flag.fill", md: "flag", isFilled: true },
  "flag-outline": { sf: "flag", md: "flag" },
  "person-outline": { sf: "person", md: "person" },
  person: { sf: "person.fill", md: "person", isFilled: true },
  "person-add-outline": { sf: "person.badge.plus", md: "person_add" },
  "people-outline": { sf: "person.2", md: "group" },
  people: { sf: "person.2.fill", md: "group", isFilled: true },
  "calendar-outline": { sf: "calendar", md: "calendar_today" },
  calendar: { sf: "calendar", md: "calendar_month" },
  "calendar-clear-outline": { sf: "calendar", md: "calendar_today" },
  "time-outline": { sf: "clock", md: "schedule" },
  time: { sf: "clock.fill", md: "schedule", isFilled: true },
  "checkbox-outline": { sf: "checkmark.square", md: "check_box" },
  checkbox: { sf: "checkmark.square.fill", md: "check_box", isFilled: true },
  "mail-outline": { sf: "envelope", md: "mail" },
  mail: { sf: "envelope.fill", md: "mail", isFilled: true },
  "mail-open-outline": { sf: "envelope.open", md: "drafts" },
  "mail-unread-outline": { sf: "envelope.badge", md: "mark_email_unread" },
  call: { sf: "phone.fill", md: "call", isFilled: true },
  "call-outline": { sf: "phone", md: "call" },
  "camera-outline": { sf: "camera", md: "photo_camera" },
  "images-outline": { sf: "photo.on.rectangle", md: "photo_library" },
  "videocam-outline": { sf: "video", md: "videocam" },
  "mic-outline": { sf: "mic", md: "mic" },
  "document-outline": { sf: "doc", md: "draft" },
  "document-text-outline": { sf: "doc.text", md: "description" },
  "document-attach-outline": { sf: "doc.badge.plus", md: "attach_file_add" },
  "clipboard-outline": { sf: "doc.on.clipboard", md: "content_paste" },
  "list-outline": { sf: "list.bullet", md: "list" },
  "grid-outline": { sf: "square.grid.2x2", md: "grid_view" },
  grid: { sf: "square.grid.2x2.fill", md: "grid_view", isFilled: true },
  "settings-outline": { sf: "gearshape", md: "settings" },
  settings: { sf: "gearshape.fill", md: "settings", isFilled: true },
  "location-outline": { sf: "mappin.and.ellipse", md: "location_on" },
  location: { sf: "location.fill", md: "location_on", isFilled: true },
  "navigate-outline": { sf: "location", md: "near_me" },
  "qr-code-outline": { sf: "qrcode", md: "qr_code" },
  "chatbubble-outline": { sf: "bubble.left", md: "chat_bubble" },
  chatbubble: { sf: "bubble.left.fill", md: "chat_bubble", isFilled: true },
  "chatbubble-ellipses-outline": { sf: "ellipsis.bubble", md: "sms" },
  "trophy-outline": { sf: "trophy", md: "trophy" },
  trophy: { sf: "trophy.fill", md: "trophy", isFilled: true },
  "document-text": { sf: "doc.text.fill", md: "description", isFilled: true },
  at: { sf: "at", md: "alternate_email" },
  megaphone: { sf: "megaphone.fill", md: "campaign", isFilled: true },
  gift: { sf: "gift.fill", md: "redeem", isFilled: true },
  "gift-outline": { sf: "gift", md: "redeem" },
  flame: { sf: "flame.fill", md: "local_fire_department", isFilled: true },
  "arrow-up": { sf: "arrow.up", md: "arrow_upward" },
  "arrow-down": { sf: "arrow.down", md: "arrow_downward" },
  remove: { sf: "minus", md: "remove" },
  "podium-outline": { sf: "medal", md: "leaderboard" },
  "trending-up": { sf: "chart.line.uptrend.xyaxis", md: "trending_up" },
  "bar-chart-outline": { sf: "chart.bar", md: "bar_chart" },
  "stats-chart": { sf: "chart.bar.fill", md: "bar_chart", isFilled: true },
  "pie-chart-outline": { sf: "chart.pie", md: "pie_chart" },
  "analytics-outline": { sf: "chart.xyaxis.line", md: "analytics" },
  "globe-outline": { sf: "globe", md: "public" },
  "cloud-upload-outline": { sf: "icloud.and.arrow.up", md: "cloud_upload" },
  "play-circle-outline": { sf: "play.circle", md: "play_circle" },
  "phone-portrait-outline": { sf: "iphone", md: "smartphone" },
  "file-tray-outline": { sf: "tray", md: "inbox" },
  "flash-outline": { sf: "bolt", md: "bolt" },
  "snow-outline": { sf: "snowflake", md: "ac_unit" },
  "tv-outline": { sf: "tv", md: "tv" },
  "git-branch-outline": { sf: "arrow.triangle.branch", md: "account_tree" },
  "git-network-outline": { sf: "point.3.connected.trianglepath.dotted", md: "lan" },
  "keypad-outline": { sf: "circle.grid.3x3", md: "dialpad" },
  "hand-left": { sf: "hand.raised.fill", md: "back_hand", isFilled: true },
  "layers-outline": { sf: "square.3.layers.3d", md: "layers" },
  "easel-outline": { sf: "rectangle.on.rectangle", md: "co_present" },
  "construct-outline": { sf: "wrench.and.screwdriver", md: "construction" },
  "medkit-outline": { sf: "cross.case", md: "medical_services" },
};
