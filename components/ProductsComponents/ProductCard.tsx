import { TABS_COLORS } from '@/constants/colors';
import { FONT_NAMES } from '@/constants/fonts';
import React, { useState } from 'react';
import axios from 'axios';
import {
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Modal,
    TextInput,
    Alert
} from 'react-native';
import { useTabContext } from '@/context/TabsContext';
import { useAuthContext } from '@/context/AuthContext';
interface ProductCardProps {
    image: string;
    title: string;
    icon: string;
    salary: string;
    available: number;
    productId: number;
    getProducts: () => Promise<void>;
}
const ProductCard = ({ image, title, icon, salary, available, productId, getProducts }: ProductCardProps) => {
    const [modalVisible, setModalVisible] = useState(false);
    const [quantity, setQuantity] = useState('1');
    const [newSalary, setNewSalary] = useState('');
    const { setLosses, setPurchases, purchases, losses } = useTabContext();
    const { userDetails, setUserDetails } = useAuthContext();
    const [isLoading, setIsLoading] = useState(false);
    const handlePurchase = async () => {
        try {
            setIsLoading(true);
            const quantityNum = parseInt(quantity);
            const newSalaryNum = parseFloat(newSalary);
            const originalSalaryNum = parseFloat(salary);

            if (!quantity || quantityNum <= 0) {
                Alert.alert('Error', 'Please enter a valid quantity');
                return;
            }
            if (!newSalary || newSalaryNum <= 0) {
                Alert.alert('Error', 'Please enter a valid salary');
                return;
            }
            if (quantityNum > available) {
                Alert.alert('Error', `Only ${available} items available`);
                return;
            }
            const percentChange = ((newSalaryNum - originalSalaryNum) / originalSalaryNum) * 100;
            const response = await axios.post(`${process.env.EXPO_PUBLIC_SERVER_URL}/api/purchase`, {
                product_id: productId,
                user_id: userDetails?.id,
                percent: percentChange.toFixed(2),
                quantity: quantityNum,
                new_salary: newSalaryNum,
                available: quantityNum
            });
            if (response.data) {
                Alert.alert('Success', response.data.message || 'Purchase created successfully!');
                if (setLosses && response.data.loss) {
                    setLosses([...losses, response.data.loss]);
                    if (setUserDetails && userDetails) {
                        const lossAmount = parseFloat(response.data.loss.loss);
                        const currentMoney = userDetails?.money;
                        const newMoney = (currentMoney - lossAmount).toFixed(2);
                        setUserDetails({
                            ...userDetails,
                            money: newMoney
                        });
                    }
                }
                if (setPurchases && response.data.purchase) {
                    const filteredPurchases = purchases.filter(purchase =>
                        purchase.id !== response.data.purchase.id
                    );
                    setPurchases([...filteredPurchases, response.data.purchase]);
                    await getProducts();
                }
                handleModalClose();
            }
        } catch (error: any) {
            console.log('Purchase error:', error);
            Alert.alert(
                'Error',
                error.response?.data?.error || error.message || 'Failed to complete purchase'
            );
        } finally {
            setIsLoading(false);
        }
    };
    const resetForm = () => {
        setQuantity('1');
        setNewSalary('');
    };
    const handleModalClose = () => {
        if (!isLoading) {
            setModalVisible(false);
            resetForm();
        }
    };
    return (
        <>
            <View style={styles.productCardContainer}>
                <View style={styles.iconsContainer}>
                    <Image
                        source={{ uri: image }}
                        style={styles.productImage}
                        resizeMode="cover"
                    />
                </View>
                <View style={styles.bodyContainer}>
                    <Text style={styles.title} numberOfLines={2}>{title}</Text>
                    <View style={styles.companyContainer}>
                        <View style={styles.companyIconContainer}>
                            <Image source={{ uri: icon }} style={styles.companyIcon} />
                        </View>
                        <View style={styles.salaryContainer}>
                            <Text style={styles.salary}>${salary}</Text>
                        </View>
                    </View>
                    <View style={styles.availableContainer}>
                        <Text style={styles.available}>{available} available</Text>
                    </View>
                    <TouchableOpacity
                        style={[
                            styles.buttonStyleBuy,
                            isLoading && styles.disabledButton
                        ]}
                        onPress={() => setModalVisible(true)}
                        disabled={isLoading}
                    >
                        <Text style={[
                            styles.textStyleButton,
                            isLoading && styles.disabledButtonText
                        ]}>
                            {isLoading ? 'Processing...' : 'Purchase'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={handleModalClose}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <Text style={styles.modalTitle}>Purchase {title}</Text>
                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>Quantity</Text>
                            <TextInput
                                style={[
                                    styles.textInput,
                                    isLoading && styles.disabledInput
                                ]}
                                value={quantity}
                                onChangeText={setQuantity}
                                keyboardType="numeric"
                                placeholder="Enter quantity"
                                placeholderTextColor="#999"
                                editable={!isLoading}
                            />
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>New Salary</Text>
                            <TextInput
                                style={[
                                    styles.textInput,
                                    isLoading && styles.disabledInput
                                ]}
                                value={newSalary}
                                onChangeText={setNewSalary}
                                keyboardType="numeric"
                                placeholder="Enter new salary"
                                placeholderTextColor="#999"
                                editable={!isLoading}
                            />
                        </View>
                        <View style={styles.modalButtonsContainer}>
                            <TouchableOpacity
                                style={[
                                    styles.modalButton,
                                    styles.cancelButton,
                                    isLoading && styles.disabledButton
                                ]}
                                onPress={handleModalClose}
                                disabled={isLoading}
                            >
                                <Text style={[
                                    styles.modalButtonText,
                                    styles.cancelButtonText,
                                    isLoading && styles.disabledButtonText
                                ]}>
                                    Cancel
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[
                                    styles.modalButton,
                                    styles.confirmButton,
                                    isLoading && styles.disabledButton
                                ]}
                                onPress={handlePurchase}
                                disabled={isLoading}
                            >
                                <Text style={[
                                    styles.modalButtonText,
                                    isLoading && styles.disabledButtonText
                                ]}>
                                    {isLoading ? 'Processing...' : 'Confirm Purchase'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </>
    );
}
export default ProductCard;
const styles = StyleSheet.create({
    productCardContainer: {
        flexDirection: 'column',
        rowGap: 10,
        padding: 10,
        backgroundColor: TABS_COLORS.PRIMARY_BACKGROUND,
        borderRadius: 10,
        flex: 1,
    },
    iconsContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    productImage: {
        width: '100%',
        height: 120,
        borderRadius: 8,
    },
    bodyContainer: {
        flexDirection: 'column',
        rowGap: 10,
    },
    title: {
        color: 'white',
        fontSize: 14,
        fontWeight: 'bold',
        fontFamily: FONT_NAMES.NUNITO
    },
    companyContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        columnGap: 7,
    },
    companyIconContainer: {
        width: 35,
        height: 35,
        borderRadius: 50,
        borderWidth: 1,
        borderColor: 'white',
        alignItems: 'center',
        justifyContent: 'center'
    },
    companyIcon: {
        width: 20,
        height: 20,
        marginRight: 0.5,
        marginBottom: 0.5,
    },
    salaryContainer: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    salary: {
        color: 'white',
        fontSize: 12,
        fontWeight: '500',
        fontFamily: FONT_NAMES.NUNITO
    },
    availableContainer: {
        backgroundColor: 'rgba(128, 128, 128, 0.2)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        alignSelf: 'flex-start',
        borderWidth: 1,
        borderColor: 'rgba(128, 128, 128, 0.3)',
    },
    available: {
        color: 'lightgray',
        fontSize: 12,
        fontWeight: '500',
        fontFamily: FONT_NAMES.NUNITO
    },
    buttonStyleBuy: {
        width: 100,
        height: 40,
        borderRadius: 5,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: TABS_COLORS.SECONDARY_COLOR,
        marginTop: 10,
    },
    textStyleButton: {
        fontWeight: 'bold',
        color: 'white',
        fontFamily: FONT_NAMES.NUNITO
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContainer: {
        backgroundColor: TABS_COLORS.PRIMARY_BACKGROUND,
        borderRadius: 15,
        padding: 20,
        width: '100%',
        maxWidth: 400,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    modalTitle: {
        color: 'white',
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
    },
    inputContainer: {
        marginBottom: 15,
    },
    inputLabel: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 8,
    },
    textInput: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.3)',
        borderRadius: 8,
        padding: 12,
        color: 'white',
        fontSize: 16,
    },
    disabledInput: {
        opacity: 0.6,
    },
    availableText: {
        color: 'lightgray',
        fontSize: 12,
        marginTop: 5,
        fontStyle: 'italic',
    },
    originalSalaryText: {
        color: 'lightgray',
        fontSize: 12,
        marginTop: 5,
        fontStyle: 'italic',
    },
    totalContainer: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        padding: 15,
        borderRadius: 8,
        marginVertical: 10,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    totalText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
        fontFamily: FONT_NAMES.NUNITO
    },
    modalButtonsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
        gap: 10,
    },
    modalButton: {
        flex: 1,
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cancelButton: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    confirmButton: {
        backgroundColor: TABS_COLORS.SECONDARY_COLOR,
    },
    modalButtonText: {
        color: 'white',
        fontSize: 12,
        fontWeight: 'bold',
    },
    cancelButtonText: {
        color: 'lightgray',
    },
    disabledButton: {
        opacity: 0.5,
    },
    disabledButtonText: {
        opacity: 0.7,
    },
});