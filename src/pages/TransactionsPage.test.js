import React from 'react';
import { render, screen } from '@testing-library/react';
import TransactionsPage from './TransactionsPage';
import { useData } from '../contexts/DataContext';
import useModal from '../hooks/useModal';
import '@testing-library/jest-dom';

// Mock the context and hook
jest.mock('../contexts/DataContext');
jest.mock('../hooks/useModal');

// Mock child components that are not the focus of this test to simplify
jest.mock('../components/forms/TransactionForm', () => () => <div data-testid="transaction-form">Transaction Form</div>);

describe('TransactionsPage', () => {
    beforeEach(() => {
        // Reset mocks before each test
        useData.mockReset();
        useModal.mockReset();
    });

    test('renders transactions with accessible edit and delete buttons', () => {
        // Mock data
        const mockTransactions = [
            {
                id: '1',
                date: new Date('2023-01-01'),
                description: 'Grocery',
                amount: 100,
                type: 'expense',
                category: 'Food',
                accountId: 'acc1'
            }
        ];
        const mockAccounts = [
            { id: 'acc1', name: 'Main Checking' }
        ];

        // Setup mock return values
        useData.mockReturnValue({
            transactions: mockTransactions,
            accounts: mockAccounts,
            addTransaction: jest.fn(),
            updateTransaction: jest.fn(),
            deleteTransaction: jest.fn(),
            loading: false
        });

        // We need to mock useModal differently because it's called twice in the component
        // But for this test, returning default values is enough as we are checking the list rendering
        useModal.mockReturnValue({
            isOpen: false,
            modalData: null,
            openModal: jest.fn(),
            closeModal: jest.fn()
        });

        render(<TransactionsPage />);

        // Check if transaction is rendered
        expect(screen.getByText('Grocery')).toBeInTheDocument();
        expect(screen.getByText('Main Checking')).toBeInTheDocument();

        // Check for accessible buttons
        const editButtons = screen.getAllByRole('button', { name: /edit transaction/i });
        const deleteButtons = screen.getAllByRole('button', { name: /delete transaction/i });

        expect(editButtons).toHaveLength(1);
        expect(deleteButtons).toHaveLength(1);
    });

    test('renders empty state when no transactions', () => {
        useData.mockReturnValue({
            transactions: [],
            accounts: [],
            loading: false
        });

        useModal.mockReturnValue({
            isOpen: false,
            modalData: null,
            openModal: jest.fn(),
            closeModal: jest.fn()
        });

        render(<TransactionsPage />);

        expect(screen.getByText('No transactions found.')).toBeInTheDocument();
    });
});
