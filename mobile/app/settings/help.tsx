import { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Linking, Platform } from 'react-native';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../constants/theme';
import BackButton from '../../components/BackButton';

const faqs = [
  {
    question: 'Como faço para favoritar um bar ou farmácia?',
    answer: 'Toque no estabelecimento no mapa ou na lista de busca para abrir os detalhes. Na tela de detalhes, clique no ícone de coração ❤️ para adicionar aos favoritos. Você pode ver todos os seus favoritos na aba "Salvos".',
  },
  {
    question: 'O aplicativo funciona fora de Recife?',
    answer: 'Sim! O SocialMap funciona em qualquer cidade. Quando você permite o acesso à localização, o app busca estabelecimentos próximos aonde você estiver. A localização padrão (Recife) é usada apenas quando a permissão não é concedida.',
  },
  {
    question: 'Como faço check-in em um estabelecimento?',
    answer: 'Abra os detalhes do estabelecimento e toque no botão "📍 Fazer Check-in". Você acumula pontos a cada check-in realizado. Seu histórico fica disponível no perfil.',
  },
  {
    question: 'Posso avaliar os lugares que visito?',
    answer: 'Sim! Na tela de detalhes do estabelecimento, role até a seção de avaliações e clique em "Avaliar". Dê uma nota de 1 a 5 estrelas e opcionalmente escreva um comentário.',
  },
  {
    question: 'Como funciona o mapa interativo?',
    answer: 'O mapa exibe marcadores coloridos por categoria. Arraste para navegar, toque em um marcador para ver o preview do local, use as abas de categoria para filtrar e a barra de busca para encontrar pelo nome. Os botões de zoom (+/−) e o botão de GPS ajudam na navegação.',
  },
  {
    question: 'Quais são os planos disponíveis?',
    answer: 'Free (grátis) — recursos básicos. Basic (R$49,90/mês) — recursos intermediários. Pro (R$99,90/mês) — dashboard e analytics. Premium (R$199,90/mês) — todos os recursos. Para assinar, acesse Perfil > Planos.',
  },
  {
    question: 'Como excluir minha conta?',
    answer: 'Acesse Perfil > Configurações > Excluir Conta. A exclusão é irreversível e remove todos os seus dados da plataforma. Se tiver dificuldade, entre em contato pelo suporte.',
  },
  {
    question: 'Como denunciar um estabelecimento ou avaliação?',
    answer: 'No momento, as denúncias devem ser feitas pelo email de suporte. Envie os detalhes e anexos para suporte@bgt.com que nossa equipe analisará o caso.',
  },
  {
    question: 'O SocialMap é gratuito?',
    answer: 'Sim! O uso básico do SocialMap é totalmente gratuito — você pode buscar lugares, avaliar, favoritar e fazer check-in sem custo. Os planos pagos são voltados para donos de estabelecimentos que desejam recursos extras como dashboard e destaque no mapa.',
  },
];

export default function HelpScreen() {
  const insets = useSafeAreaInsets();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const appVersion = Constants.expoConfig?.version || '1.0.0';

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <View style={{ paddingHorizontal: 16, paddingVertical: 16 }}>
        <BackButton />
        <Text style={{ fontSize: 24, fontWeight: '700', color: colors.white, marginTop: 12 }}>Ajuda</Text>
      </View>

      <View style={{ paddingHorizontal: 16, gap: 16, paddingBottom: 40 }}>
        <Text style={{ fontSize: 16, fontWeight: '600', color: colors.white }}>
          ❓ Perguntas Frequentes
        </Text>

        {faqs.map((faq, index) => (
          <View key={index} style={{
            backgroundColor: colors.card, borderRadius: 12, overflow: 'hidden',
            borderWidth: 1, borderColor: colors.border,
          }}>
            <TouchableOpacity
              onPress={() => setOpenIndex(openIndex === index ? null : index)}
              style={{
                flexDirection: 'row', alignItems: 'center', padding: 16,
              }}
            >
              <Text style={{ color: colors.white, fontSize: 15, flex: 1, fontWeight: '500' }}>
                {faq.question}
              </Text>
              <Text style={{ color: colors.gray, fontSize: 18 }}>
                {openIndex === index ? '−' : '+'}
              </Text>
            </TouchableOpacity>
            {openIndex === index && (
              <View style={{ paddingHorizontal: 16, paddingBottom: 16 }}>
                <Text style={{ color: colors.gray, fontSize: 14, lineHeight: 20 }}>
                  {faq.answer}
                </Text>
              </View>
            )}
          </View>
        ))}

        <Text style={{ fontSize: 16, fontWeight: '600', color: colors.white, marginTop: 8 }}>
          📚 Tutoriais
        </Text>

        <TouchableOpacity
          onPress={() => router.push('/onboarding')}
          style={{
            backgroundColor: colors.card, borderRadius: 12, padding: 16,
            flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border,
          }}
        >
          <View style={{
            width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,107,0,0.1)',
            justifyContent: 'center', alignItems: 'center', marginRight: 14,
          }}>
            <Text style={{ fontSize: 20 }}>🎓</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.white, fontSize: 15, fontWeight: '600' }}>
              Ver tutorial de introdução
            </Text>
            <Text style={{ color: colors.gray, fontSize: 13, marginTop: 2 }}>
              Relembre como usar o app
            </Text>
          </View>
          <Text style={{ color: colors.gray, fontSize: 20 }}>›</Text>
        </TouchableOpacity>

        <Text style={{ fontSize: 16, fontWeight: '600', color: colors.white, marginTop: 8 }}>
          📞 Canal de Suporte
        </Text>

        <TouchableOpacity
          onPress={() => Linking.openURL('mailto:suporte@bgt.com?subject=Feedback%20-%20SocialMap')}
          style={{
            backgroundColor: colors.card, borderRadius: 12, padding: 16,
            flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border,
          }}
        >
          <View style={{
            width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,107,0,0.1)',
            justifyContent: 'center', alignItems: 'center', marginRight: 14,
          }}>
            <Text style={{ fontSize: 20 }}>✉️</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.white, fontSize: 15, fontWeight: '600' }}>
              Enviar feedback
            </Text>
            <Text style={{ color: colors.gray, fontSize: 13, marginTop: 2 }}>
              Relate bugs ou sugira melhorias
            </Text>
          </View>
          <Text style={{ color: colors.gray, fontSize: 20 }}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => Linking.openURL(`mailto:suporte@bgt.com?subject=Report%20de%20problema%20-%20SocialMap&body=Versão%20do%20app:%20${appVersion}%0ASistema:%20${Platform.OS}%0ADescrição%20do%20problema:%20`)}
          style={{
            backgroundColor: colors.card, borderRadius: 12, padding: 16,
            flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border,
          }}
        >
          <View style={{
            width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(239,68,68,0.1)',
            justifyContent: 'center', alignItems: 'center', marginRight: 14,
          }}>
            <Text style={{ fontSize: 20 }}>🛠️</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.white, fontSize: 15, fontWeight: '600' }}>
              Reportar problema
            </Text>
            <Text style={{ color: colors.gray, fontSize: 13, marginTop: 2 }}>
              Inclui versão e sistema automaticamente
            </Text>
          </View>
          <Text style={{ color: colors.gray, fontSize: 20 }}>›</Text>
        </TouchableOpacity>

        <Text style={{ fontSize: 16, fontWeight: '600', color: colors.white, marginTop: 8 }}>
          ℹ️ Sobre o App
        </Text>

        <View style={{
          backgroundColor: colors.card, borderRadius: 16, padding: 20,
          borderWidth: 1, borderColor: colors.border,
        }}>
          <Text style={{ color: colors.gray, fontSize: 14, lineHeight: 22 }}>
            SocialMap v{appVersion}{'\n'}
            Plataforma de descoberta de lugares locais{'\n\n'}
            Para mais informações, consulte:{'\n'}
            • Política de Privacidade{'\n'}
            • Termos de Serviço
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
