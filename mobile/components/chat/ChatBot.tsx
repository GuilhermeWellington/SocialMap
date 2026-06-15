import React, { useState, useRef, useEffect } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import Svg, { Path, Circle } from 'react-native-svg'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors, shadow } from '../../styles/colors'

function ChatIcon() {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12c0 1.821.487 3.53 1.338 5L2.5 21.5l4.5-.838A9.955 9.955 0 0012 22z" stroke={colors.white} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={9} cy={12} r={0.5} fill={colors.white} />
      <Circle cx={12} cy={12} r={0.5} fill={colors.white} />
      <Circle cx={15} cy={12} r={0.5} fill={colors.white} />
    </Svg>
  )
}

function SendIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke={colors.white} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}

function CloseIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M18 6L6 18M6 6l12 12" stroke={colors.white} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  )
}

type Option = { n: number; label: string }

const mainOptions: Option[] = [
  { n: 1, label: 'Sobre o SocialMap' },
  { n: 2, label: 'Funcionalidades do App' },
  { n: 3, label: 'Planos e Assinaturas' },
  { n: 4, label: 'Sistema de Pontos' },
  { n: 5, label: 'Categorias' },
  { n: 6, label: 'Eventos' },
  { n: 7, label: 'Cadastro e Login' },
  { n: 8, label: 'Perfil e Configurações' },
  { n: 9, label: 'Administradores' },
  { n: 0, label: 'Encerrar' },
]

type Step =
  | 'main'
  | 'about'
  | 'features'
  | 'features_list'
  | 'plans'
  | 'points'
  | 'categories'
  | 'events'
  | 'auth'
  | 'profile_settings'
  | 'admin'

const menus: Record<Step, string> = {
  main: '',
  about: '',
  features: '',
  features_list: '',
  plans: '',
  points: '',
  categories: '',
  events: '',
  auth: '',
  profile_settings: '',
  admin: '',
}

const content: Record<Step, string> = {
  main: 'Olá! Bem-vindo ao assistente SocialMap. Escolha uma opção:\n\n' +
    mainOptions.map(o => `${o.n}. ${o.label}`).join('\n'),

  about: '📌 SOBRE O SOCIALMAP\n\n' +
    'O SocialMap é uma plataforma mobile de descoberta de estabelecimentos locais. ' +
    'Ele permite encontrar lugares próximos no mapa, avaliar, favoritar, fazer check-in e participar de eventos.\n\n' +
    '🏗️ ARQUITETURA\n' +
    '• Backend: Node.js + Express + TypeScript + Prisma ORM\n' +
    '• Banco: PostgreSQL\n' +
    '• Mobile: Expo SDK 54 + React Native 0.81 + Expo Router\n' +
    '• Autenticação: JWT (access + refresh tokens)\n' +
    '• Validação: Zod\n' +
    '• Estado global: Zustand\n' +
    '• Server state: TanStack React Query\n\n' +
    '📋 MODELOS DO BANCO\n' +
    '15 modelos: User, Category, Establishment, Review, Favorite, Checkin, Event, Notification, Plan, Subscription, Reward, entre outros.\n\n' +
    'Digite 0 para voltar ao menu principal.',

  features: '📱 FUNCIONALIDADES\n\n' +
    '1. Mapa Interativo - Marcadores, busca, filtro por categoria, GPS\n' +
    '2. Busca textual com ordenação (distância, nota, nome)\n' +
    '3. Avaliações com nota e comentário\n' +
    '4. Favoritar estabelecimentos\n' +
    '5. Check-in geolocalizado (ganhe pontos!)\n' +
    '6. Eventos com participação\n' +
    '7. Notificações push\n' +
    '8. Planos de assinatura\n' +
    '9. Dashboard para donos de estabelecimento\n' +
    '10. Painel administrativo\n\n' +
    'Digite 0 para voltar.',

  features_list: '',

  plans: '💳 PLANOS E ASSINATURAS\n\n' +
    '• Free - Grátis\n' +
    '• Basic - R$ 49,90/mês\n' +
    '• Pro - R$ 99,90/mês\n' +
    '• Premium - R$ 199,90/mês\n\n' +
    'Status disponíveis: Ativo, Cancelado, Expirado, Trial\n\n' +
    'Para assinar, acesse a aba Perfil > Planos no app.\n\n' +
    'Digite 0 para voltar ao menu principal.',

  points: '⭐ SISTEMA DE PONTOS\n\n' +
    '• Cada check-in em um estabelecimento rende 10 pontos!\n' +
    '• Os pontos são acumulados no seu perfil\n' +
    '• É possível resgatar recompensas com os pontos acumulados\n' +
    '• Acesse seu histórico de check-ins e recompensas no Perfil\n\n' +
    'Digite 0 para voltar ao menu principal.',

  categories: '📂 CATEGORIAS\n\n' +
    'Os estabelecimentos são organizados por categorias. ' +
    'Você pode filtrar no mapa tocando nas abas horizontais ou na busca.\n\n' +
    'As categorias ajudam a encontrar o tipo de lugar desejado: ' +
    'restaurantes, bares, lojas, serviços, etc.\n\n' +
    'Digite 0 para voltar ao menu principal.',

  events: '🎉 EVENTOS\n\n' +
    '• Estabelecimentos podem criar eventos com data, descrição e local\n' +
    '• Usuários podem participar dos eventos\n' +
    '• Cada evento tem limite de participantes\n' +
    '• Os eventos futuros aparecem nos detalhes do estabelecimento\n' +
    '• Acesse a tela de Eventos pelo Perfil\n\n' +
    'Digite 0 para voltar ao menu principal.',

  auth: '🔐 CADASTRO E LOGIN\n\n' +
    'CADASTRO:\n' +
    '• Informe nome, email e senha (mínimo 6 caracteres)\n' +
    '• Após cadastrar, você já pode fazer login\n\n' +
    'LOGIN:\n' +
    '• Email e senha\n' +
    '• Gera accessToken (válido por 15 minutos) + refreshToken (válido por 7 dias)\n' +
    '• O app renova o token automaticamente\n\n' +
    'ESQUECEU A SENHA?\n' +
    '• Tela de recuperação disponível no splash\n' +
    '• Um link de recuperação é enviado para o email\n\n' +
    'Digite 0 para voltar ao menu principal.',

  profile_settings: '👤 PERFIL E CONFIGURAÇÕES\n\n' +
    'PERFIL:\n' +
    '• Foto, nome, email e telefone\n' +
    '• Pontuação total\n' +
    '• Estatísticas: avaliações, favoritos, check-ins\n' +
    '• Categorias de interesse\n\n' +
    'CONFIGURAÇÕES:\n' +
    '• Push notifications (ativar/desativar)\n' +
    '• Notificações por email\n' +
    '• Modo escuro\n' +
    '• Localização\n' +
    '• Privacidade do perfil\n\n' +
    'HISTÓRICO:\n' +
    '• Check-ins realizados\n' +
    '• Recompensas resgatadas\n\n' +
    'Digite 0 para voltar ao menu principal.',

  admin: '🛡️ ADMINISTRADORES\n\n' +
    'Funções exclusivas para usuários com role ADMIN:\n' +
    '• Listar todos os usuários\n' +
    '• Listar estabelecimentos pendentes\n' +
    '• Aprovar ou rejeitar estabelecimentos\n' +
    '• Remover avaliações (moderação)\n' +
    '• Relatórios do sistema\n\n' +
    'Os estabelecimentos passam por aprovação antes de ficarem visíveis no mapa.\n\n' +
    'Digite 0 para voltar ao menu principal.',
}

const subMenus: Record<Step, Option[]> = {
  main: mainOptions,
  about: [],
  features: [],
  features_list: [],
  plans: [],
  points: [],
  categories: [],
  events: [],
  auth: [],
  profile_settings: [],
  admin: [],
}

function handleStep(step: Step, value: number): { text: string; next: Step } {
  if (value === 0) return { text: content.main, next: 'main' }

  switch (step) {
    case 'main':
      switch (value) {
        case 1: return { text: content.about, next: 'about' }
        case 2: return { text: content.features, next: 'features' }
        case 3: return { text: content.plans, next: 'plans' }
        case 4: return { text: content.points, next: 'points' }
        case 5: return { text: content.categories, next: 'categories' }
        case 6: return { text: content.events, next: 'events' }
        case 7: return { text: content.auth, next: 'auth' }
        case 8: return { text: content.profile_settings, next: 'profile_settings' }
        case 9: return { text: content.admin, next: 'admin' }
        default:
          return { text: 'Opção inválida. Digite um número de 0 a 9.\n\n' + content.main, next: 'main' }
      }
    default:
      return { text: content.main, next: 'main' }
  }
}

type Message = {
  id: string
  text: string
  sender: 'user' | 'bot'
}

export default function ChatBot() {
  const insets = useSafeAreaInsets()
  const [visible, setVisible] = useState(false)
  const [step, setStep] = useState<Step>('main')
  const [messages, setMessages] = useState<Message[]>([
    { id: '0', text: content.main, sender: 'bot' },
  ])
  const [input, setInput] = useState('')
  const flatListRef = useRef<FlatList>(null)

  useEffect(() => {
    if (visible) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100)
    }
  }, [visible, messages])

  function handleNumberPress(num: number) {
    const userMsg: Message = { id: Date.now().toString(), text: num.toString(), sender: 'user' }
    const { text, next } = handleStep(step, num)
    const botMsg: Message = { id: (Date.now() + 1).toString(), text, sender: 'bot' }
    setMessages(prev => [...prev, userMsg, botMsg])
    setStep(next)
  }

  const handleChangeText = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '')
    setInput(cleaned)
  }

  const handleSubmit = () => {
    if (input === '') return
    const num = parseInt(input, 10)
    setInput('')
    handleNumberPress(num)
  }

  return (
    <>
      <TouchableOpacity
        style={[styles.fab, { bottom: 85 }]}
        onPress={() => setVisible(true)}
        accessibilityLabel="Abrir chat"
        accessibilityRole="button"
      >
        <ChatIcon />
      </TouchableOpacity>

      <Modal visible={visible} animationType="slide" transparent>
        <KeyboardAvoidingView
          style={styles.overlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={[styles.container, { paddingTop: insets.top + 10 }]}>
            <View style={styles.header}>
              <Text style={styles.headerTitle}>Assistente SocialMap</Text>
              <TouchableOpacity onPress={() => setVisible(false)}>
                <CloseIcon />
              </TouchableOpacity>
            </View>

            <FlatList
              ref={flatListRef}
              data={messages}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.messageList}
              renderItem={({ item }) => (
                <View
                  style={[
                    styles.bubble,
                    item.sender === 'user' ? styles.userBubble : styles.botBubble,
                  ]}
                >
                  <Text style={[styles.bubbleText, item.sender === 'user' && styles.userText]}>
                    {item.text}
                  </Text>
                </View>
              )}
            />

            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                value={input}
                onChangeText={handleChangeText}
                placeholder="Digite o número..."
                placeholderTextColor={colors.gray}
                onSubmitEditing={handleSubmit}
                returnKeyType="send"
                keyboardType="number-pad"
              />
              <TouchableOpacity style={styles.sendButton} onPress={handleSubmit}>
                <SendIcon />
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  )
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.orange,
    justifyContent: 'center',
    alignItems: 'center',
    boxShadow: shadow(4, 8, '#000', 0.4),
    elevation: 8,
    zIndex: 100,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '700',
  },
  messageList: {
    padding: 16,
    flexGrow: 1,
  },
  bubble: {
    maxWidth: '90%',
    padding: 12,
    borderRadius: 16,
    marginBottom: 10,
  },
  botBubble: {
    backgroundColor: colors.card,
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
  },
  userBubble: {
    backgroundColor: colors.orange,
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
    minWidth: 36,
    alignItems: 'center',
  },
  bubbleText: {
    color: colors.white,
    fontSize: 15,
    lineHeight: 20,
  },
  userText: {
    color: colors.white,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.card,
  },
  input: {
    flex: 1,
    height: 44,
    backgroundColor: colors.background,
    borderRadius: 22,
    paddingHorizontal: 16,
    color: colors.white,
    fontSize: 15,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.orange,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
})
