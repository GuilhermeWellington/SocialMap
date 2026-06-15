import { View, Text, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../constants/theme';
import BackButton from '../../components/BackButton';

const developers = [
  {
    name: 'Klebson Felix',
    role: 'Desenvolvedor Full Stack',
    github: 'https://github.com/klebsonfelix286',
    linkedin: 'https://linkedin.com/in/klebsonfelix',
  },
];

const futureGoals = [
  {
    icon: '🏅',
    title: 'Gamificação Cultural',
    desc: 'Conquista de medalhas e títulos virtuais ao explorar novos pontos históricos e estabelecimentos da região.',
  },
  {
    icon: '🤝',
    title: 'Rede Colaborativa',
    desc: 'Permitir que moradores locais cadastrem e atualizem informações de novos pontos comerciais de forma independente.',
  },
  {
    icon: '🎫',
    title: 'Parcerias Locais',
    desc: 'Cupons de desconto exclusivos integrados ao mapa para incentivar o consumo na economia do seu próprio bairro.',
  },
];

export default function AboutScreen() {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <View style={{ paddingHorizontal: 16, paddingVertical: 16 }}>
        <BackButton />
        <Text style={{ fontSize: 28, fontWeight: '700', color: colors.white, marginTop: 12 }}>
          Sobre
        </Text>
        <Text style={{ fontSize: 14, color: colors.gray, marginTop: 4 }}>
          Conheça a história e o futuro do SocialMAP
        </Text>
      </View>

      <View style={{ paddingHorizontal: 16, gap: 16, paddingBottom: 40 }}>

        {/* Missão */}
        <View style={{
          backgroundColor: colors.card, borderRadius: 16, padding: 20,
          borderWidth: 1, borderColor: colors.border, borderLeftWidth: 3, borderLeftColor: colors.primary,
        }}>
          <Text style={{ fontSize: 20, fontWeight: '700', color: colors.white, marginBottom: 12 }}>
            Nossa Missão
          </Text>
          <Text style={{ color: colors.gray, fontSize: 14, lineHeight: 24 }}>
            O SocialMAP nasceu com o propósito de aproximar as pessoas das riquezas e utilidades 
            que estão logo ali, na esquina de casa. Em uma região tão vibrante e cheia de vida 
            como a Região Metropolitana de Recife, acreditamos que a tecnologia deve servir para 
            fortalecer a comunidade local e valorizar o comércio de bairro.
          </Text>
          <Text style={{ color: colors.gray, fontSize: 14, lineHeight: 24, marginTop: 12 }}>
            Seja para encontrar uma farmácia de plantão de madrugada no Centro do Recife, 
            descobrir um novo barzinho aconchegante nos arredores do Espinheiro, ou mapear 
            os eventos culturais e artísticos que movimentam as ladeiras de Olinda, o SocialMAP 
            simplifica a sua rota. Nosso foco é o hiperlocal: menos tempo de deslocamento, 
            mais conexão com o seu entorno.
          </Text>
        </View>

        {/* Conectando */}
        <View style={{
          backgroundColor: colors.card, borderRadius: 16, padding: 20,
          borderWidth: 1, borderColor: colors.border,
        }}>
          <Text style={{ fontSize: 20, fontWeight: '700', color: colors.white, marginBottom: 12 }}>
            🌍 Conectando Pernambuco
          </Text>
          <Text style={{ color: colors.gray, fontSize: 14, lineHeight: 24 }}>
            Começamos nossa jornada pulsando no coração de Recife e Olinda, mas nossa visão 
            de futuro é cruzar pontes e estradas. Queremos expandir essa rede de localização 
            fácil para Jaboatão dos Guararapes, Paulista, Camaragibe e, futuramente, levar 
            essa facilidade para o interior do estado, apoiando pequenos comerciantes e 
            conectando cidadãos de ponta a ponta de Pernambuco.
          </Text>
        </View>

        {/* Visão de Futuro */}
        <View style={{
          backgroundColor: colors.card, borderRadius: 16, padding: 20,
          borderWidth: 1, borderColor: colors.border,
        }}>
          <Text style={{ fontSize: 20, fontWeight: '700', color: colors.white, marginBottom: 4 }}>
            🚀 Visão de Futuro
          </Text>
          <Text style={{ color: colors.gray, fontSize: 13, lineHeight: 18, marginBottom: 16 }}>
            Este projeto está em constante evolução
          </Text>

          {futureGoals.map((goal, index) => (
            <View
              key={index}
              style={{
                flexDirection: 'row', gap: 14,
                paddingVertical: 12,
                borderTopWidth: index > 0 ? 1 : 0,
                borderTopColor: colors.border,
              }}
            >
              <View style={{
                width: 44, height: 44, borderRadius: 12,
                backgroundColor: 'rgba(255,107,0,0.1)',
                justifyContent: 'center', alignItems: 'center',
              }}>
                <Text style={{ fontSize: 22 }}>{goal.icon}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.white, fontSize: 15, fontWeight: '600' }}>
                  {goal.title}
                </Text>
                <Text style={{ color: colors.gray, fontSize: 13, lineHeight: 18, marginTop: 4 }}>
                  {goal.desc}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Engenharia */}
        <View style={{
          backgroundColor: colors.card, borderRadius: 16, padding: 20,
          borderWidth: 1, borderColor: colors.border,
        }}>
          <Text style={{ fontSize: 20, fontWeight: '700', color: colors.white, marginBottom: 12 }}>
            🛠️ Engenharia por Trás do Código
          </Text>
          <Text style={{ color: colors.gray, fontSize: 14, lineHeight: 24 }}>
            O SocialMAP é uma aplicação web moderna construída por desenvolvedores que acreditam 
            no impacto social da tecnologia. Nosso sistema utiliza as melhores práticas de 
            desenvolvimento do mercado, unindo uma arquitetura robusta no back-end com uma 
            experiência de usuário (UX) fluida, rápida e adaptada para o tema escuro.
          </Text>
        </View>

        {/* Créditos */}
        <View style={{
          backgroundColor: colors.card, borderRadius: 16, padding: 20,
          borderWidth: 1, borderColor: colors.border,
        }}>
          <Text style={{ fontSize: 20, fontWeight: '700', color: colors.white, marginBottom: 16 }}>
            👨‍💻 Créditos
          </Text>

          {developers.map((dev, index) => (
            <View key={index}>
              <View style={{
                flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16,
              }}>
                <View style={{
                  width: 52, height: 52, borderRadius: 26,
                  backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center',
                }}>
                  <Text style={{ fontSize: 26 }}>👤</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.white, fontSize: 17, fontWeight: '600' }}>
                    {dev.name}
                  </Text>
                  <Text style={{ color: colors.gray, fontSize: 13, marginTop: 2 }}>
                    {dev.role}
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: 'row', gap: 12 }}>
                <TouchableOpacity
                  onPress={() => Linking.openURL(dev.github)}
                  style={{
                    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
                    backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 14,
                    borderWidth: 1, borderColor: colors.border, gap: 8,
                  }}
                >
                  <Text style={{ fontSize: 18 }}>🐙</Text>
                  <Text style={{ color: colors.white, fontSize: 14, fontWeight: '600' }}>GitHub</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => Linking.openURL(dev.linkedin)}
                  style={{
                    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
                    backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 14,
                    borderWidth: 1, borderColor: colors.border, gap: 8,
                  }}
                >
                  <Text style={{ fontSize: 18 }}>💼</Text>
                  <Text style={{ color: colors.white, fontSize: 14, fontWeight: '600' }}>LinkedIn</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

      </View>
    </ScrollView>
  );
}
