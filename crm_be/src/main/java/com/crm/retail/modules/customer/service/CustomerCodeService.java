package com.crm.retail.modules.customer.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.crm.retail.modules.customer.entity.Customer;
import com.crm.retail.modules.customer.repository.CustomerRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CustomerCodeService {

    private final CustomerRepository customerRepository;

    /**
     * Generate next customer code with prefix CUS and 4-digit padding.
     * Example: CUS0001, CUS0002
     */
    public synchronized String generateNextCustomerCode() {
        final String prefix = "CUS";
        final int padding = 4;

        int max = 0;
        List<Customer> existing = customerRepository.findAllByCodeStartingWith(prefix);
        for (Customer c : existing) {
            String code = c.getCode();
            if (code == null || !code.startsWith(prefix)) {
                continue;
            }
            String numPart = code.substring(prefix.length());
            if (!numPart.matches("\\d+")) {
                continue;
            }
            try {
                int n = Integer.parseInt(numPart);
                if (n > max) {
                    max = n;
                }
            } catch (NumberFormatException ignored) {
                // ignore malformed large values
            }
        }

        int next = max + 1;
        String candidate = String.format(prefix + "%0" + padding + "d", next);
        while (customerRepository.existsByCode(candidate)) {
            next++;
            candidate = String.format(prefix + "%0" + padding + "d", next);
        }
        return candidate;
    }
}
