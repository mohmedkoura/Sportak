import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Send, Image } from 'lucide-react-native';
import { RootStackParamList } from '../navigation/types';
import { colors, fonts, fontSize, radius, spacing } from '../theme/tokens';
import { Avatar } from '../components/Avatar';
import { ScreenHeader } from '../components/ScreenHeader';
import { chatsRepo } from '../data/repository';
import { Message } from '../data/types';

type Props = NativeStackScreenProps<RootStackParamList, 'ChatThread'>;

export const ChatThreadScreen: React.FC<Props> = ({ navigation, route }) => {
  const chatId = route.params?.chatId || '';
  const recipientName = route.params?.recipientName || 'المحادثة';

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');

  useEffect(() => {
    let active = true;
    if (chatId) {
      chatsRepo.getMessages(chatId).then((list) => {
        if (active) setMessages(list);
      });
    }
    return () => {
      active = false;
    };
  }, [chatId]);

  const handleSend = async () => {
    if (!inputText.trim()) return;
    const text = inputText.trim();
    setInputText('');
    try {
      const sent = await chatsRepo.sendMessage(chatId, text);
      setMessages((prev) => [...prev, sent]);
    } catch {
      setInputText(text);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader
        title={recipientName}
        subtitle="متصل الآن"
        onBack={() => navigation.goBack()}
        rightAction={<Avatar name={recipientName} size={36} isVerified />}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', paddingVertical: spacing.xl * 2 }}>
              <Text style={{ fontFamily: fonts.body, fontSize: fontSize.md, color: colors.muted }}>
                لا توجد رسائل بعد. ابدأ المحادثة الآن.
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const isMe = item.sender === 'me';
            return (
              <View
                style={[
                  styles.messageBubble,
                  isMe ? styles.myBubble : styles.otherBubble,
                ]}
              >
                <Text style={[styles.messageText, isMe ? styles.myText : styles.otherText]}>
                  {item.text}
                </Text>
                <Text style={[styles.timeText, isMe ? styles.myTimeText : styles.otherTimeText]}>
                  {item.time}
                </Text>
              </View>
            );
          }}
        />

        {/* Input Bar */}
        <View style={styles.inputBar}>
          <TouchableOpacity style={styles.attachBtn}>
            <Image size={22} color={colors.navy} />
          </TouchableOpacity>

          <TextInput
            style={styles.textInput}
            placeholder="اكتب رسالتك هنا..."
            placeholderTextColor={colors.mutedIcon}
            value={inputText}
            onChangeText={setInputText}
          />

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleSend}
            style={styles.sendBtn}
          >
            <Send size={18} color={colors.white} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
  messagesList: {
    paddingHorizontal: spacing.screenX,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: spacing.md,
    borderRadius: radius.card,
    gap: 4,
  },
  myBubble: {
    alignSelf: 'flex-start',
    backgroundColor: colors.orange,
    borderBottomLeftRadius: 4,
  },
  otherBubble: {
    alignSelf: 'flex-end',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderBottomRightRadius: 4,
  },
  messageText: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    lineHeight: 22,
  },
  myText: {
    color: colors.white,
  },
  otherText: {
    color: colors.navy,
  },
  timeText: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    alignSelf: 'flex-end',
  },
  myTimeText: {
    color: colors.orangeSoft,
  },
  otherTimeText: {
    color: colors.muted,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.screenX,
    paddingVertical: spacing.sm,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    gap: 10,
  },
  attachBtn: {
    width: 42,
    height: 42,
    borderRadius: radius.iconBtn,
    backgroundColor: colors.bg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textInput: {
    flex: 1,
    height: 44,
    backgroundColor: colors.bg,
    borderRadius: radius.input,
    paddingHorizontal: spacing.md,
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.navy,
    textAlign: 'right',
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.iconBtn,
    backgroundColor: colors.orange,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
