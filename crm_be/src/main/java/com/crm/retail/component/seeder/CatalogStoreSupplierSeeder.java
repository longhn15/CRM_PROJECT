package com.crm.retail.component.seeder;

import java.time.LocalTime;

import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.crm.retail.modules.catalog.constant.BrandStatus;
import com.crm.retail.modules.catalog.constant.CategoryStatus;
import com.crm.retail.modules.catalog.constant.ProductStatus;
import com.crm.retail.modules.catalog.constant.ProductVariantStatus;
import com.crm.retail.modules.catalog.constant.UnitStatus;
import com.crm.retail.modules.catalog.entity.AttributeType;
import com.crm.retail.modules.catalog.entity.Brand;
import com.crm.retail.modules.catalog.entity.Category;
import com.crm.retail.modules.catalog.entity.Product;
import com.crm.retail.modules.catalog.entity.ProductVariant;
import com.crm.retail.modules.catalog.entity.Unit;
import com.crm.retail.modules.catalog.repository.AttributeTypeRepository;
import com.crm.retail.modules.catalog.repository.BrandRepository;
import com.crm.retail.modules.catalog.repository.CategoryRepository;
import com.crm.retail.modules.catalog.repository.ProductRepository;
import com.crm.retail.modules.catalog.repository.ProductVariantRepository;
import com.crm.retail.modules.catalog.repository.UnitRepository;
import com.crm.retail.modules.procurement.constant.SupplierStatus;
import com.crm.retail.modules.procurement.entity.Supplier;
import com.crm.retail.modules.procurement.repository.SupplierRepository;
import com.crm.retail.modules.store.constant.StoreStatus;
import com.crm.retail.modules.store.constant.StoreType;
import com.crm.retail.modules.store.entity.Store;
import com.crm.retail.modules.store.repository.StoreRepository;
import com.crm.retail.modules.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class CatalogStoreSupplierSeeder {

    private final UserRepository userRepository;
    private final AttributeTypeRepository attributeTypeRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final UnitRepository unitRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final StoreRepository storeRepository;
    private final SupplierRepository supplierRepository;

    @Transactional
    public void seed() {
        initAttributeTypes();
        initCatalogStoresAndSuppliers();
    }

    private void initAttributeTypes() {
        createAttributeTypeIfNotExist("COLOR", "Màu sắc");
        createAttributeTypeIfNotExist("SIZE", "Kích thước");
        createAttributeTypeIfNotExist("CAPACITY", "Dung lượng");
        createAttributeTypeIfNotExist("MATERIAL", "Chất liệu");
        createAttributeTypeIfNotExist("RAM", "Bộ nhớ RAM");
        createAttributeTypeIfNotExist("WEIGHT", "Trọng lượng");
        createAttributeTypeIfNotExist("ORIGIN", "Xuất xứ");
        createAttributeTypeIfNotExist("WARRANTY", "Thời hạn bảo hành");
    }

    private void createAttributeTypeIfNotExist(String code, String name) {
        if (!attributeTypeRepository.existsByCode(code)) {
            AttributeType attrType = AttributeType.builder()
                    .code(code)
                    .name(name)
                    .build();
            attributeTypeRepository.save(attrType);
            log.info("AttributeType {} ({}) created successfully.", name, code);
        }
    }

    private void initCatalogStoresAndSuppliers() {
        String adminUserId = userRepository.findByUsername("admin").map(user -> user.getId()).orElse(null);

        // Seed Categories
        Category category = createCategoryIfNotExist("DT", "Điện thoại", adminUserId);
        createCategoryIfNotExist("LT", "Laptop", adminUserId);
        createCategoryIfNotExist("PK", "Phụ kiện", adminUserId);
        createCategoryIfNotExist("TB", "Thiết bị văn phòng", adminUserId);

        // Seed Brands
        Brand brand = createBrandIfNotExist("APPLE", "Apple", adminUserId);
        createBrandIfNotExist("SAMSUNG", "Samsung", adminUserId);
        createBrandIfNotExist("XIAOMI", "Xiaomi", adminUserId);
        createBrandIfNotExist("DELL", "Dell", adminUserId);
        createBrandIfNotExist("HP", "HP", adminUserId);

        // Seed Units
        Unit unit = createUnitIfNotExist("CAI", "Cái", adminUserId);
        createUnitIfNotExist("HOP", "Hộp", adminUserId);
        createUnitIfNotExist("BO", "Bộ", adminUserId);
        createUnitIfNotExist("CHAI", "Chai", adminUserId);

        // Seed Product
        Product product = productRepository.findByCode("IPHONE17").orElseGet(() -> {
            Product p = Product.builder()
                    .code("IPHONE17")
                    .name("iPhone 17")
                    .description("Điện thoại iPhone 17 với màn hình OLED, chip Apple A19.")
                    .categoryId(category.getId())
                    .brandId(brand.getId())
                    .unitId(unit.getId())
                    .status(ProductStatus.ACTIVE)
                    .createdBy(adminUserId)
                    .build();
            return productRepository.save(p);
        });

        // Seed Variants
        if (!productVariantRepository.existsBySku("IPHONE17-256GB-ĐEN")) {
            ProductVariant variant1 = ProductVariant.builder()
                    .product(product)
                    .name("Đen 256GB")
                    .sku("IPHONE17-256GB-ĐEN")
                    .barcode("8939346060229")
                    .status(ProductVariantStatus.ACTIVE)
                    .isDefault(true)
                    .createdBy(adminUserId)
                    .build();
            productVariantRepository.save(variant1);
        }

        if (!productVariantRepository.existsBySku("IPHONE17-128GB-CAM")) {
            ProductVariant variant2 = ProductVariant.builder()
                    .product(product)
                    .name("Cam 128GB")
                    .sku("IPHONE17-128GB-CAM")
                    .barcode("8939346060210")
                    .status(ProductVariantStatus.ACTIVE)
                    .isDefault(false)
                    .createdBy(adminUserId)
                    .build();
            productVariantRepository.save(variant2);
        }

        // Seed Stores
        createStoreIfNotExist("CNH1", "Cửa hàng Huế - Chi nhánh Hùng Vương", StoreType.MAIN_STORE, LocalTime.of(8, 0), LocalTime.of(22, 0), adminUserId);
        createStoreIfNotExist("CNH2", "Cửa hàng Huế - Chi nhánh Lê Lợi", StoreType.BRANCH, LocalTime.of(8, 0), LocalTime.of(22, 0), adminUserId);
        createStoreIfNotExist("CNH3", "Cửa hàng Huế - Chi nhánh Nguyễn Huệ", StoreType.BRANCH, LocalTime.of(8, 0), LocalTime.of(22, 0), adminUserId);

        // Seed Suppliers
        createSupplierIfNotExist("APPLEVN", "Công ty Apple Việt Nam", "0901234567", "contact@apple.com.vn", adminUserId);
        createSupplierIfNotExist("SAMSUNGVN", "Công ty Samsung Việt Nam", "0907654321", "contact@samsung.com.vn", adminUserId);
        createSupplierIfNotExist("XIAOMIVN", "Công ty Xiaomi Việt Nam", "0909876543", "contact@xiaomi.com.vn", adminUserId);
        createSupplierIfNotExist("DIGIWORLD", "Công ty Cổ phần Thế giới Số - Digiworld", "02873088888", "contact@digiworld.com.vn", adminUserId);
    }

    private void createStoreIfNotExist(String code, String name, StoreType type, LocalTime openedAt, LocalTime closedAt, String adminUserId) {
        if (storeRepository.findByCode(code).isEmpty()) {
            Store store = Store.builder()
                    .code(code)
                    .name(name)
                    .type(type)
                    .openedAt(openedAt)
                    .closedAt(closedAt)
                    .status(StoreStatus.ACTIVE)
                    .createdBy(adminUserId)
                    .build();
            storeRepository.save(store);
            log.info("Store {} ({}) created successfully.", name, code);
        }
    }

    private void createSupplierIfNotExist(String code, String name, String phone, String email, String adminUserId) {
        if (supplierRepository.findByCode(code).isEmpty()) {
            Supplier supplier = Supplier.builder()
                    .code(code)
                    .name(name)
                    .phone(phone)
                    .email(email)
                    .currencyCode("VND")
                    .status(SupplierStatus.ACTIVE)
                    .createdBy(adminUserId)
                    .build();
            supplierRepository.save(supplier);
            log.info("Supplier {} ({}) created successfully.", name, code);
        }
    }

    private Category createCategoryIfNotExist(String code, String name, String adminUserId) {
        return categoryRepository.findByCode(code).orElseGet(() -> {
            Category c = Category.builder()
                    .code(code)
                    .name(name)
                    .status(CategoryStatus.ACTIVE)
                    .createdBy(adminUserId)
                    .build();
            return categoryRepository.save(c);
        });
    }

    private Brand createBrandIfNotExist(String code, String name, String adminUserId) {
        return brandRepository.findByCode(code).orElseGet(() -> {
            Brand b = Brand.builder()
                    .code(code)
                    .name(name)
                    .status(BrandStatus.ACTIVE)
                    .createdBy(adminUserId)
                    .build();
            return brandRepository.save(b);
        });
    }

    private Unit createUnitIfNotExist(String code, String name, String adminUserId) {
        return unitRepository.findByCode(code).orElseGet(() -> {
            Unit u = Unit.builder()
                    .code(code)
                    .name(name)
                    .status(UnitStatus.ACTIVE)
                    .createdBy(adminUserId)
                    .build();
            return unitRepository.save(u);
        });
    }
}
