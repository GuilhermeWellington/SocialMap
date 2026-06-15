import { View, Text, ScrollView, TouchableOpacity, Linking, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../constants/theme';
import BackButton from '../../components/BackButton';

function Section({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) {
  return (
    <View style={{
      backgroundColor: colors.card, borderRadius: 16, padding: 20,
      borderWidth: 1, borderColor: colors.border,
    }}>
      <Text style={{ fontSize: 18, fontWeight: '700', color: colors.white, marginBottom: 12 }}>
        {icon} {title}
      </Text>
      {children}
    </View>
  );
}

function LinkRow({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        backgroundColor: colors.card, borderRadius: 12, padding: 16,
        flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border,
      }}
    >
      <View style={{
        width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,107,0,0.1)',
        justifyContent: 'center', alignItems: 'center', marginRight: 14,
      }}>
        <Text style={{ fontSize: 20 }}>{icon}</Text>
      </View>
      <Text style={{ color: colors.white, fontSize: 16, flex: 1, fontWeight: '600' }}>{label}</Text>
      <Text style={{ color: colors.gray, fontSize: 20 }}>›</Text>
    </TouchableOpacity>
  );
}

export default function PrivacyScreen() {
  const insets = useSafeAreaInsets();

  function openLocationSettings() {
    if (Platform.OS === 'web') {
      if (navigator?.permissions) {
        navigator.permissions.query({ name: 'geolocation' }).then((result) => {
          if (result.state === 'granted') {
            alert('Permissão de localização já concedida. Para revogar, acesse as configurações do seu navegador.');
          } else {
            alert('Permissão de localização negada. Acesse as configurações do seu navegador para permitir.');
          }
        }).catch(() => {
          alert('Não foi possível verificar a permissão de localização. Acesse as configurações do seu navegador.');
        });
      } else {
        alert('Acesse as configurações do seu navegador para gerenciar permissões de localização.');
      }
    } else {
      Linking.openSettings();
    }
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <View style={{ paddingHorizontal: 16, paddingVertical: 16 }}>
        <BackButton />
        <Text style={{ fontSize: 24, fontWeight: '700', color: colors.white, marginTop: 12 }}>Privacidade</Text>
      </View>

      <View style={{ paddingHorizontal: 16, gap: 16, paddingBottom: 40 }}>
        <Section icon="📍" title="Uso da Localização">
          <Text style={{ color: colors.gray, fontSize: 14, lineHeight: 22 }}>
            O SocialMap usa sua localização apenas para encontrar estabelecimentos
            próximos a você. Seus dados de localização não são armazenados em
            nossos servidores nem rastreados em segundo plano. Você pode usar o
            app normalmente mesmo sem conceder permissão — nesse caso, usamos
            Recife como localização padrão.
          </Text>
        </Section>

        <LinkRow icon="⚙️" label="Gerenciar permissões" onPress={openLocationSettings} />

        <Section icon="📋" title="Dados Coletados">
          <Text style={{ color: colors.gray, fontSize: 14, lineHeight: 24 }}>
            • Nome e email — identificação da conta{'\n'}
            • Avatar — exibição no perfil{'\n'}
            • Check-ins e avaliações — funcionalidade do app{'\n'}
            • Localização — apenas durante o uso, não armazenada{'\n'}
            • Dados de uso anonimizados — melhoria do app
          </Text>
        </Section>

        <Section icon="🔒" title="Compartilhamento">
          <Text style={{ color: colors.gray, fontSize: 14, lineHeight: 22 }}>
            O SocialMap não vende nem compartilha seus dados pessoais com terceiros.
            Suas informações são usadas exclusivamente para o funcionamento da plataforma.
          </Text>
        </Section>

        <Section icon="⚖️" title="Seus Direitos (LGPD)">
          <Text style={{ color: colors.gray, fontSize: 14, lineHeight: 24 }}>
            • Acessar seus dados a qualquer momento{'\n'}
            • Corrigir informações desatualizadas{'\n'}
            • Excluir sua conta e dados associados{'\n'}
            • Exportar seus dados (portabilidade){'\n'}
            • Revogar consentimento de uso
          </Text>
        </Section>

        <LinkRow
          icon="✉️"
          label="Solicitar exclusão de dados"
          onPress={() => Linking.openURL('mailto:privacidade@bgt.com?subject=Solicitação%20de%20exclusão%20de%20dados')}
        />

        <LinkRow
          icon="📦"
          label="Exportar meus dados"
          onPress={() => Linking.openURL('mailto:privacidade@bgt.com?subject=Solicitação%20de%20exportação%20de%20dados')}
        />

        <Section icon="📄" title="Políticas">
          <Text style={{ color: colors.gray, fontSize: 14, lineHeight: 22, marginBottom: 12 }}>
            Consulte nossos documentos oficiais para mais detalhes sobre o tratamento dos seus dados.
          </Text>
        </Section>

        <LinkRow
          icon="🔏"
          label="Política de Privacidade"
          onPress={() => Linking.openURL('https://socialmap.app/privacy')}
        />

        <LinkRow
          icon="📜"
          label="Termos de Serviço"
          onPress={() => Linking.openURL('https://socialmap.app/terms')}
        />

        <Section icon="📧" title="Contato DPO">
          <Text style={{ color: colors.gray, fontSize: 14, lineHeight: 22 }}>
            Encarregado de Proteção de Dados (DPO):{'\n'}
            privacidade@bgt.com
          </Text>
        </Section>
      </View>
    </ScrollView>
  );
}
