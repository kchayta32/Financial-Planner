import { useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, where, getDocs, orderBy } from 'firebase/firestore';

export interface CalculationHistory {
    id?: string;
    type: 'loan' | 'roi' | 'compound' | 'compound_interest' | 'tvm' | 'retirement_planner' | 'dividend-yield' | 'stock-return' | 'dca-simulator';
    inputs: Record<string, number | string>;
    outputs: Record<string, number | string>;
    timestamp: Date;
    userId?: string;
}

export const useCalculationHistory = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const saveCalculation = async (calculation: Omit<CalculationHistory, 'id' | 'timestamp'>) => {
        setLoading(true);
        setError(null);
        try {
            const docRef = await addDoc(collection(db, 'calculations'), {
                ...calculation,
                timestamp: new Date(),
            });
            setLoading(false);
            return docRef.id;
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to save calculation');
            setLoading(false);
            return null;
        }
    };

    const loadCalculations = async (type?: 'loan' | 'roi' | 'compound' | 'tvm', userId?: string) => {
        setLoading(true);
        setError(null);
        try {
            let q = query(collection(db, 'calculations'), orderBy('timestamp', 'desc'));

            if (type) {
                q = query(q, where('type', '==', type));
            }

            if (userId) {
                q = query(q, where('userId', '==', userId));
            }

            const querySnapshot = await getDocs(q);
            const calculations: CalculationHistory[] = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                timestamp: doc.data().timestamp.toDate(),
            })) as CalculationHistory[];

            setLoading(false);
            return calculations;
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load calculations');
            setLoading(false);
            return [];
        }
    };

    return {
        saveCalculation,
        loadCalculations,
        loading,
        error,
    };
};
