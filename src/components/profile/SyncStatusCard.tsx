import React from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { colors } from "../../theme/colors";
import type { SyncQueueItem, SyncQueueStatus } from "../../profile/types";

interface SyncStatusCardProps {
  queue: SyncQueueItem[];
  lastSyncedAt: string | null;
  isOffline: boolean;
  isSyncing: boolean;
}

function getRelativeTime(timestamp: number | string): string {
  const diff = Date.now() - new Date(timestamp).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (diff < 60000) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  if (hours < 24) return `${hours} hr ago`;
  return `${days} day${days > 1 ? "s" : ""} ago`;
}

function formatActionLabel(item: SyncQueueItem): string {
  const typeLabel =
    item.type[0] + item.type.slice(1).toLowerCase();
  const entityLabel = item.entity.replace(/_/g, " ");
  return `${typeLabel} ${entityLabel}`;
}

interface PillStyle {
  background: string;
  text: string;
  label: string;
}

function getPillStyle(
  isOffline: boolean,
  pendingCount: number,
  isSyncing: boolean
): PillStyle {
  if (isOffline) {
    return {
      background: colors.dangerBg,
      text: colors.dangerText,
      label: "Offline",
    };
  }
  if (isSyncing) {
    return {
      background: colors.warningBg,
      text: colors.warningText,
      label: "Syncing...",
    };
  }
  if (pendingCount > 0) {
    return {
      background: colors.warningBg,
      text: colors.warningText,
      label: "Pending sync",
    };
  }
  return {
    background: colors.successBg,
    text: colors.successText,
    label: "Up to date",
  };
}

interface QueueItemVisual {
  iconBg: string;
  iconText: string;
  iconGlyph: string;
  rightLabel: string;
  rightColor: string;
}

function getItemVisual(status: SyncQueueStatus): QueueItemVisual {
  if (status === "synced") {
    return {
      iconBg: colors.successBg,
      iconText: colors.success,
      iconGlyph: "\u2713",
      rightLabel: "Synced",
      rightColor: colors.success,
    };
  }
  if (status === "failed") {
    return {
      iconBg: colors.dangerBg,
      iconText: colors.danger,
      iconGlyph: "\u2715",
      rightLabel: "Failed",
      rightColor: colors.danger,
    };
  }
  return {
    iconBg: colors.warningBg,
    iconText: colors.amber,
    iconGlyph: "\u2191",
    rightLabel: "Pending",
    rightColor: colors.amber,
  };
}

export function SyncStatusCard({
  queue,
  lastSyncedAt,
  isOffline,
  isSyncing,
}: SyncStatusCardProps): React.ReactElement {
  const pendingCount = queue.filter((q) => q.status === "pending").length;
  const pill = getPillStyle(isOffline, pendingCount, isSyncing);
  const recent = queue.slice(-4).reverse();

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Sync Status</Text>
        <View style={[styles.pill, { backgroundColor: pill.background }]}>
          <Text style={[styles.pillText, { color: pill.text }]}>
            {pill.label}
          </Text>
        </View>
      </View>

      <View style={styles.lastSyncedRow}>
        <Text style={styles.clockEmoji}>{"\uD83D\uDD50"}</Text>
        <Text style={styles.lastSyncedText}>
          {lastSyncedAt
            ? `Last synced: ${getRelativeTime(lastSyncedAt)}`
            : "Never synced"}
        </Text>
      </View>

      {recent.length === 0 ? (
        <Text style={styles.emptyText}>No recent actions</Text>
      ) : (
        recent.map((item) => {
          const visual = getItemVisual(item.status);
          return (
            <View key={item.id} style={styles.itemRow}>
              <View
                style={[styles.itemIcon, { backgroundColor: visual.iconBg }]}
              >
                <Text style={[styles.itemIconText, { color: visual.iconText }]}>
                  {visual.iconGlyph}
                </Text>
              </View>
              <View style={styles.itemMiddle}>
                <Text style={styles.itemAction}>
                  {formatActionLabel(item)}
                </Text>
                <Text style={styles.itemTime}>
                  {getRelativeTime(item.timestamp)}
                </Text>
              </View>
              <Text style={[styles.itemStatus, { color: visual.rightColor }]}>
                {visual.rightLabel}
              </Text>
            </View>
          );
        })
      )}
    </View>
  );
}

export default SyncStatusCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    ...Platform.select({
      ios: {
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
  },
  pillText: {
    fontSize: 11,
    fontWeight: "600",
  },
  lastSyncedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  clockEmoji: {
    fontSize: 13,
  },
  lastSyncedText: {
    fontSize: 12,
    color: colors.textMuted,
  },
  emptyText: {
    fontSize: 13,
    color: colors.textPlaceholder,
    textAlign: "center",
    paddingVertical: 8,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 7,
  },
  itemIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  itemIconText: {
    fontSize: 13,
    fontWeight: "700",
  },
  itemMiddle: {
    flex: 1,
  },
  itemAction: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.textDefault,
  },
  itemTime: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 1,
  },
  itemStatus: {
    fontSize: 11,
    fontWeight: "500",
  },
});
