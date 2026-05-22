package com.crm.retail.modules.catalog;

import com.crm.retail.BaseIntegrationTest;
import com.crm.retail.common.exception.ValidationException;
import com.crm.retail.modules.catalog.constant.ProductStatus;
import com.crm.retail.modules.catalog.dto.request.CreateProductRequest;
import com.crm.retail.modules.catalog.entity.Product;
import com.crm.retail.modules.catalog.repository.ProductRepository;
import com.crm.retail.modules.catalog.service.ProductService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;

@Transactional
public class ProductServiceTest extends BaseIntegrationTest {

    @Autowired
    private ProductService productService;

    @Autowired
    private ProductRepository productRepository;

    @Test
    void createProduct_rejectsDuplicatedCode() {
        productService.createProduct(buildProductRequest("PROD-001", "BAR-001", "Product A", new BigDecimal("10000"), new BigDecimal("7000"), 10));

        Throwable thrown = catchThrowable(() -> productService.createProduct(buildProductRequest("PROD-001", "BAR-002", "Product B", new BigDecimal("12000"), new BigDecimal("8000"), 5)));

        assertThat(thrown).isInstanceOf(ValidationException.class);
        assertThat(((ValidationException) thrown).getFieldErrors()).containsKey("code");
    }

    @Test
    void createProduct_rejectsDuplicatedBarcode() {
        productService.createProduct(buildProductRequest("PROD-001", "BAR-001", "Product A", new BigDecimal("10000"), new BigDecimal("7000"), 10));

        Throwable thrown = catchThrowable(() -> productService.createProduct(buildProductRequest("PROD-002", "BAR-001", "Product B", new BigDecimal("12000"), new BigDecimal("8000"), 5)));

        assertThat(thrown).isInstanceOf(ValidationException.class);
        assertThat(((ValidationException) thrown).getFieldErrors()).containsKey("barcode");
    }

    @Test
    void createProduct_persistsDraftProduct() {
        productService.createProduct(buildProductRequest("PROD-001", "BAR-001", "Product A", new BigDecimal("10000"), new BigDecimal("7000"), 10));

        Product savedProduct = productRepository.findByCode("PROD-001").orElseThrow();
        assertThat(savedProduct.getBarcode()).isEqualTo("BAR-001");
        assertThat(savedProduct.getStatus()).isEqualTo(ProductStatus.DRAFT);
        assertThat(savedProduct.getSellingPrice()).isEqualByComparingTo("10000");
        assertThat(savedProduct.getCostPrice()).isEqualByComparingTo("7000");
        assertThat(savedProduct.getStockQuantity()).isEqualTo(10);
    }

    @Test
    void createProduct_rejectsNegativePriceAndStock() {
        Throwable thrown = catchThrowable(() -> productService.createProduct(
                buildProductRequest("PROD-003", "BAR-003", "Product C", new BigDecimal("-1"), new BigDecimal("-2"), -1)));

        assertThat(thrown).isInstanceOf(ValidationException.class);
        assertThat(((ValidationException) thrown).getFieldErrors()).containsKeys("sellingPrice", "costPrice", "stockQuantity");
    }

    private CreateProductRequest buildProductRequest(String code, String barcode, String name, BigDecimal sellingPrice, BigDecimal costPrice, Integer stockQuantity) {
        CreateProductRequest request = new CreateProductRequest();
        request.setCode(code);
        request.setBarcode(barcode);
        request.setName(name);
        request.setSellingPrice(sellingPrice);
        request.setCostPrice(costPrice);
        request.setStockQuantity(stockQuantity);
        return request;
    }
}
