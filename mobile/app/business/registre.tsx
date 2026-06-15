
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import api from '../../services/api';
import { endpoints } from '../../constants/api';
import { Ionicons } from '@expo/vector-icons';

export default function RegistreEstabelecimento() {
    const router = useRouter();

    const [name, setName] = useState('');
    const [category, setCategory] = useState('');
    const [address, setAddress] = useState('');
    const [number, setNumber] = useState('');
    const [cnpj, setCnpj] = useState('');
    const [photoSelected, setPhotoSelected] = useState(false);

    const handleSave = () => {
        if (!name || !category || !address || !number || !cnpj) {
            alert('Por favor, preencha todos os campos obrigatórios!');
            return;
        }
        if (!photoSelected) {
            alert('Por favor, adicione uma foto do estabelecimento!');
            return;
        }

        alert('Estabelecimento cadastrado com sucesso!');
        router.push('/business/dashboard');
    };
    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.title}>Registrar Estabelecimento</Text>
            <Text style={styles.subtitle}>Preencha as informações do seu estabelecimento para começar a usar o app!</Text>

            <Text style={styles.label}>Nome do Estabelecimento</Text>
            <TextInput style={styles.input} placeholder="Digite o nome do estabelecimento" placeholderTextColor="#8E8E93" value={name} onChangeText={setName} />

            <Text style={styles.label}>Categoria</Text>
            <TextInput style={styles.input} placeholder="Digite a categoria" placeholderTextColor="#8E8E93" value={category} onChangeText={setCategory} />

            <Text style={styles.label}>Endereço</Text>
            <TextInput style={styles.input} placeholder="Digite o endereço" placeholderTextColor="#8E8E93" value={address} onChangeText={setAddress} />

            <Text style={styles.label}>CNPJ</Text>
            <TextInput style={styles.input} placeholder="00.000.000/0001-00" placeholderTextColor="#8E8E93" value={cnpj} onChangeText={setCnpj} keyboardType="numeric" />

            <Text style={styles.label}>Telefone</Text>
            <TextInput style={styles.input} placeholder="Ex: (00) 00000-0000" placeholderTextColor="#8E8E93" value={number} onChangeText={setNumber} keyboardType="numeric" />

            <Text style={styles.label}>Foto do Estabelecimento</Text>

            <TouchableOpacity
                style={{
                    backgroundColor: photoSelected ? '#4CD964' : '#2C2C2E',
                    padding: 16,
                    borderRadius: 10,
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'row',
                    gap: 8,
                    marginBottom: 20,
                    borderWidth: 1,
                    borderColor: photoSelected ? '#4CD964' : '#3A3A3C',
                    borderStyle: 'dashed'
                }}
                onPress={() => setPhotoSelected(!photoSelected)}>
                <Ionicons
                    name={photoSelected ? "checkmark-circle-outline" : "camera-outline"} size={22} color="#FFF" />

                <Text style={{ color: '#FFF', fontWeight: '600' }}>
                    {photoSelected ? 'Foto Adicionada com Sucesso!' : 'Clique para Selecionar Foto'}
                </Text>

            </TouchableOpacity>

            <TouchableOpacity style={styles.button} onPress={handleSave}>
                <Text style={styles.buttonText}>Salvar</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelButton} onPress={() => router.push('/(tabs)/profile')}>
                <Ionicons name="arrow-back-outline" size={20} color="#FFF" />
                <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>

        </ScrollView>
    );
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0B0B0D',
        padding: 20
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginTop: 30,
        marginBottom: 8
    },
    subtitle: {
        color: '#8E8E93',
        fontSize: 14,
        marginBottom: 30,
    },
    label: {
        color: '#8E8E93',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8
    },
    input: {
        backgroundColor: '#16161A',
        color: '#FFFFFF',
        padding: 16,
        borderRadius: 8,
        marginBottom: 2,
        fontSize: 16
    },
    button: {
        backgroundColor: '#FF5722',
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 12,
        marginBottom: 12
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold'
    },
    cancelButton: {
        backgroundColor: '#FF3B30',
        width: '100%',
        height: 50,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginTop: 12,
    },
    cancelButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '600',
    },
});