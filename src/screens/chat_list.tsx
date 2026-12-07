import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeScreenProps, useFocusEffect } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MessageSquare } from 'lucide-react-native';
import { CaptainTabParamList, RootStackParamList, TraineeTabParamList } from '../navigation/types';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';
import { Card } from '../components/Card';
import { Avatar } from '../components/Avatar';
import { chatsRepo } from '../data/repository';
import { Chat } from '../data/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TraineeTabParamList & CaptainTabParamList, 'ChatList'>,
  NativeStackScreenProps<RootStackParamList>
>;

export const ChatListScreen: React.FC<Props> = ({ navigation }) => {
  const [chats, setChats] = useState<Chat[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      chatsRepo
        .listChats()
        .then((list) => {
          if (active) setChats(list);
        })
        .catch(() => {
          if (active) setChats([]);
        });
      return () => {
        active = false;
      };
    }, [])
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.pageTitle}>المحادثات المباشرة</Text>
        </View>

        <FlatList
          data={chats}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Card variant="white" style={styles.emptyCard}>
              <MessageSquare size={36} color={colors.mutedIcon} />
              <Text style={styles.emptyTitle}>لا توجد محادثات بعد</Text>
              <Text style={styles.emptySub}>
                ستظهر محادثاتك مع الكباتن والدعم الفني هنا.
              </Text>
            </Card>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() =>
                navigation.navigate('ChatThread', {
                  chatId: item.id,
                  recipientName: item.participantName,
                })
              }
            >
              <Card variant="white" style={styles.chatCard}>
                <Avatar name={item.participantName} size={52} isVerified={item.participantVerified} />

                <View style={styles.chatInfo}>
                  <View style={styles.topRow}>
                    <Text style={styles.recipientName}>{item.participantName}</Text>
                    <Text style={styles.timeText}>{item.lastMessageTime}</Text>
                  </View>

                  <View style={styles.bottomRow}>
                    <Text style={styles.lastMsgText} numberOfLines={1}>
                      {item.lastMessage}
                    </Text>

                    {item.unreadCount > 0 && (
                      <View style={styles.unreadBadge}>
                        <Text style={styles.unreadText}>{item.unreadCount}</Text>
                      </View>
                    )}
                  </View>
                </View>
              </Card>
            </TouchableOpacity>
          )}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.screenX,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  pageTitle: {
    fontFamily: fonts.heading,
    fontSize: fontSize.h1,
    color: colors.navy,
    textAlign: 'right',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  emptyTitle: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.lg,
    color: colors.navy,
    textAlign: 'center',
  },
  emptySub: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.muted,
    textAlign: 'center',
  },
  listContent: {
    paddingHorizontal: spacing.screenX,
    paddingTop: spacing.xs,
    paddingBottom: spacing.navHeight + 20,
    gap: spacing.sm,
  },
  chatCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  chatInfo: {
    flex: 1,
    gap: 4,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recipientName: {
    fontFamily: fonts.headingBold,
    fontSize: fontSize.md,
    color: colors.navy,
  },
  timeText: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastMsgText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.muted,
    marginRight: 8,
  },
  unreadBadge: {
    backgroundColor: colors.orange,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  unreadText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.xs,
    color: colors.white,
  },
});
