import { useState, createContext, ReactNode, useContext } from "react";
interface TabContextType {
    transactions: any,
    setTransactions: any,
    incomes: any,
    setIncomes: any,
    losses: any,
    setLosses: any,
    purchases: any,
    setPurchases: any,
    products: any,
    setProducts: any
    filteredProducts: any,
    setFilteredProducts: any,
    filteredPurchases: any,
    setFilteredPurchases: any
}
const TabContext = createContext<TabContextType | undefined>(undefined);
export const TabProvider = ({ children }: { children: ReactNode }) => {
    const [transactions, setTransactions] = useState([]);
    const [incomes, setIncomes] = useState([]);
    const [losses, setLosses] = useState([]);
    const [purchases, setPurchases] = useState([]);
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState<any>([]);
    const [filteredPurchases, setFilteredPurchases] = useState([]);

    return (
        <TabContext.Provider value={{ transactions, setTransactions, incomes, setIncomes, losses, setLosses, purchases, setPurchases, products, setProducts, filteredProducts, setFilteredProducts, filteredPurchases, setFilteredPurchases }}>
            {children}
        </TabContext.Provider>
    )
}
export const useTabContext = () => {
    const context = useContext(TabContext);
    if (context === undefined) throw new Error('useTabContext must be initalized!!');
    return context;
}