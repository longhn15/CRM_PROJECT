package com.crm.retail.modules.customer.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

import java.util.Arrays;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.crm.retail.modules.customer.entity.Customer;
import com.crm.retail.modules.customer.repository.CustomerRepository;

@ExtendWith(MockitoExtension.class)
public class CustomerCodeServiceTest {

    @Mock
    CustomerRepository customerRepository;

    @InjectMocks
    CustomerCodeService customerCodeService;

    @Test
    void generateNextCustomerCode_whenNoExisting_returnsFirst() {
        when(customerRepository.findAllByCodeStartingWith("CUS")).thenReturn(Arrays.asList());
        when(customerRepository.existsByCode("CUS0001")).thenReturn(false);

        String code = customerCodeService.generateNextCustomerCode();
        assertEquals("CUS0001", code);
    }

    @Test
    void generateNextCustomerCode_withExisting_returnsNext() {
        Customer c1 = new Customer(); c1.setCode("CUS0001");
        Customer c2 = new Customer(); c2.setCode("CUS0005");
        when(customerRepository.findAllByCodeStartingWith("CUS")).thenReturn(Arrays.asList(c1, c2));
        when(customerRepository.existsByCode("CUS0006")).thenReturn(false);

        String code = customerCodeService.generateNextCustomerCode();
        assertEquals("CUS0006", code);
    }
}
