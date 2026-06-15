//dashboard
import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Circle, G } from 'react-native-svg';
import { useAuthStore } from '../../store/authStore';


export default function Dashboard() {
  const screenWidth = Dimensions.get('window').width;
  const isLargeScreen = screenWidth > 900;

  const containerMaxWidth = 1200;
  const effectiveWidth = Math.min(screenWidth, containerMaxWidth);

  const contentWidth = effectiveWidth - 32;
  const chartCardWidth = isLargeScreen ? (contentWidth * 0.64) : contentWidth;
  const chartWidth = chartCardWidth - 32;

  const labels = ['10/05', '11/05', '12/05', '13/05', '14/05', '15/05', '16/05'];
  const xOffset = chartWidth / (labels.length - 1);
  const chartHeight = 150;
  const maxValue = 6000;

  const datasets = [
    { data: [3500, 4200, 4400, 4800, 4700, 5000, 5300], color: '#A061FF' },
    { data: [1500, 1800, 2100, 2300, 2600, 2900, 3100], color: '#3897F5' },
    { data: [600, 900, 1100, 1200, 1200, 1500, 1700], color: '#FFD200' },
    { data: [100, 200, 300, 400, 450, 600, 700], color: '#22C55E' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.mainScroll}>
      <View style={styles.centerWrapper}>

        <View style={styles.header}>
          <View style={styles.headerTitleContainer}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="stats-chart" size={22} color="#A061FF" />
              <Text style={styles.headerTitle}>Painel do Estabelecimento</Text>
            </View>
            <Text style={styles.headerSubtitle}>Acompanhe o desempenho do seu negócio.</Text>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.editButton} onPress={() => router.push('/business/registre')}>
              <Ionicons name="create-outline" size={16} color="#FFF" />
              <Text style={styles.editButtonText}>Editar informações</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.logoutButton} onPress={() => router.push('/(tabs)/profile')}>
              <Ionicons name="log-out-outline" size={16} color="#FF453A" />
              <Text style={styles.logoutButtonText}>Sair</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.gridContainer}>

          <View style={[styles.metricCard, { width: isLargeScreen ? '23.5%' : '48%' }]}>
            <View style={styles.cardHeader}>
              <View style={[styles.iconBadge, { backgroundColor: 'rgba(160, 97, 255, 0.15)' }]}>
                <Ionicons name="eye" size={18} color="#A061FF" />
              </View>
              <Text style={styles.cardLabel}>Visualizações</Text>
            </View>
            <Text style={styles.cardValue}>14.258</Text>
            <Text style={styles.trendingUp}>▲ +12% essa semana</Text>
          </View>

          <View style={[styles.metricCard, { width: isLargeScreen ? '23.5%' : '48%' }]}>
            <View style={styles.cardHeader}>
              <View style={[styles.iconBadge, { backgroundColor: 'rgba(56, 151, 245, 0.15)' }]}>
                <Ionicons name="chatbubble" size={16} color="#3897F5" />
              </View>
              <Text style={styles.cardLabel}>Interações</Text>
            </View>
            <Text style={styles.cardValue}>3.456</Text>
            <Text style={styles.trendingUp}>▲ +8% essa semana</Text>
          </View>

          <View style={[styles.metricCard, { width: isLargeScreen ? '23.5%' : '48%' }]}>
            <View style={styles.cardHeader}>
              <View style={[styles.iconBadge, { backgroundColor: 'rgba(255, 210, 0, 0.15)' }]}>
                <Ionicons name="star" size={16} color="#FFD200" />
              </View>
              <Text style={styles.cardLabel}>Avaliações</Text>
            </View>
            <Text style={styles.cardValue}>4.789</Text>
            <Text style={styles.trendingUp}>▲ +5% essa semana</Text>
          </View>

          <View style={[styles.metricCard, { width: isLargeScreen ? '23.5%' : '48%' }]}>
            <View style={styles.cardHeader}>
              <View style={[styles.iconBadge, { backgroundColor: 'rgba(34, 197, 94, 0.15)' }]}>
                <Ionicons name="people" size={16} color="#22C55E" />
              </View>
              <Text style={styles.cardLabel}>Seguidores</Text>
            </View>
            <Text style={styles.cardValue}>1.234</Text>
            <Text style={styles.trendingUp}>▲ +10% essa semana</Text>
          </View>
        </View>

        <View style={isLargeScreen ? styles.bottomRowWeb : styles.bottomRowMobile}>

          <View style={[styles.sectionCard, isLargeScreen && { width: '64%', marginBottom: 0 }]}>
            <Text style={styles.sectionTitle}>Desempenho <Text style={styles.sectionTitleMuted}>(últimos 7 dias)</Text></Text>

            <View style={styles.chartContainer}>
              <Svg height={chartHeight} width={chartWidth} style={styles.svgCanvas}>
                {datasets.map((dataset, datasetIndex) => {
                  const pathData = dataset.data.map((value, index) => {
                    const x = index * xOffset;
                    const y = chartHeight - (value / maxValue * chartHeight);
                    return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
                  }).join(' ');

                  return (
                    <G key={`dataset-${datasetIndex}`}>
                      <Path
                        d={pathData}
                        fill="none"
                        stroke={dataset.color}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {dataset.data.map((value, index) => {
                        const x = index * xOffset;
                        const y = chartHeight - (value / maxValue * chartHeight);
                        return (
                          <Circle
                            key={`point-${datasetIndex}-${index}`}
                            cx={x}
                            cy={y}
                            r="3.5"
                            fill="#FFF"
                            stroke={dataset.color}
                            strokeWidth="1.5"
                          />
                        );
                      })}
                    </G>
                  );
                })}
              </Svg>

              <View style={styles.chartLegends}>
                <View style={styles.legendItem}><View style={[styles.dot, { backgroundColor: '#A061FF' }]} /><Text style={styles.legendText}>Vis.</Text></View>

                <View style={styles.legendItem}><View style={[styles.dot, { backgroundColor: '#3897F5' }]} /><Text style={styles.legendText}>Inter.</Text></View>

                <View style={styles.legendItem}><View style={[styles.dot, { backgroundColor: '#FFD200' }]} /><Text style={styles.legendText}>Aval.</Text></View>
                
                <View style={styles.legendItem}><View style={[styles.dot, { backgroundColor: '#22C55E' }]} /><Text style={styles.legendText}>Seg.</Text></View>
              </View>
            </View>
          </View>

          <View style={[styles.sectionCard, isLargeScreen && { width: '34%', marginBottom: 0 }]}>

            <View style={styles.summaryTitleRow}>
              <Ionicons name="trending-up-outline" size={18} color="#A061FF" />
              <Text style={[styles.sectionTitle, { marginLeft: 6, marginBottom: 0 }]}>Resumo da semana</Text>
            </View>

            <View style={styles.summaryList}>

              <View style={styles.summaryItem}>
                <Ionicons name="eye" size={16} color="#A061FF" style={styles.summaryIcon} />
                <Text style={styles.summaryText}>Suas visualizações cresceram <Text style={styles.boldText}>12%</Text>.</Text>
              </View>

              <View style={styles.summaryItem}>
                <Ionicons name="chatbubble" size={14} color="#3897F5" style={styles.summaryIcon} />
                <Text style={styles.summaryText}>Você recebeu <Text style={styles.boldText}>8% mais</Text> interações.</Text>
              </View>

              <View style={styles.summaryItem}>
                <Ionicons name="star" size={14} color="#FFD200" style={styles.summaryIcon} />
                <Text style={styles.summaryText}>Suas avaliações aumentaram <Text style={styles.boldText}>5%</Text>.</Text>
              </View>

              <View style={styles.summaryItem}>
                <Ionicons name="people" size={14} color="#22C55E" style={styles.summaryIcon} />
                <Text style={styles.summaryText}>Seus seguidores subiram <Text style={styles.boldText}>10%</Text>.</Text>
              </View>

            </View>
          </View>

        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0E0F12',
  },
  mainScroll: {
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  centerWrapper: {
    width: '100%',
    maxWidth: 1200,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 24,
  },
  headerTitleContainer: {
    flex: 1,
    minWidth: 280,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 4,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C1E',
    borderWidth: 1,
    borderColor: '#2C2C2E',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 69, 58, 0.1)',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
  },
  logoutButtonText: {
    color: '#FF453A',
    fontSize: 14,
    fontWeight: '600',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: '2%',
  },
  metricCard: {
    backgroundColor: '#1A1B20',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#24252A',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  iconBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardLabel: {
    color: '#8E8E93',
    fontSize: 13,
    fontWeight: '500',
  },
  cardValue: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  trendingUp: {
    color: '#22C55E',
    fontSize: 12,
    fontWeight: '500',
  },
  bottomRowWeb: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 16,
  },
  bottomRowMobile: {
    flexDirection: 'column',
    width: '100%',
  },
  sectionCard: {
    backgroundColor: '#1A1B20',
    borderRadius: 12,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#24252A',
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  sectionTitleMuted: {
    color: '#8E8E93',
    fontSize: 14,
    fontWeight: 'normal',
  },
  chartContainer: {
    height: 190,
    justifyContent: 'space-between',
  },
  svgCanvas: {
    backgroundColor: '#121316',
    borderRadius: 8,
    marginVertical: 4,
  },
  chartLegends: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginTop: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    color: '#8E8E93',
    fontSize: 12,
  },
  summaryTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  summaryList: {
    gap: 12,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#121316',
    padding: 12,
    borderRadius: 8,
  },
  summaryIcon: {
    marginRight: 10,
    width: 16,
    textAlign: 'center',
  },
  summaryText: {
    color: '#C7C7CC',
    fontSize: 14,
  },
  boldText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});