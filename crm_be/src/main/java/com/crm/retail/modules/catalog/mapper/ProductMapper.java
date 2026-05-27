package com.crm.retail.modules.catalog.mapper;

import com.crm.retail.modules.catalog.constant.CategoryStatus;
import com.crm.retail.modules.catalog.constant.BrandStatus;
import com.crm.retail.modules.catalog.constant.UnitStatus;
import com.crm.retail.modules.catalog.constant.ProductStatus;
import com.crm.retail.modules.catalog.dto.response.ProductAttributeValueResponse;
import com.crm.retail.modules.catalog.dto.response.ProductListResponse;
import com.crm.retail.modules.catalog.dto.response.ProductResponse;
import com.crm.retail.modules.catalog.dto.response.ProductVariantResponse;
import com.crm.retail.modules.catalog.entity.Product;
import com.crm.retail.modules.catalog.entity.ProductAttributeValue;
import com.crm.retail.modules.catalog.entity.ProductMedia;
import com.crm.retail.modules.catalog.entity.ProductVariant;
import com.crm.retail.modules.media.dto.response.MediaResponse;
import com.crm.retail.modules.media.mapper.MediaMapper;
import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.Named;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Mapper(componentModel = "spring", uses = {CategoryMapper.class, BrandMapper.class, UnitMapper.class})
public abstract class ProductMapper {

    @Autowired
    protected MediaMapper mediaMapper;

    @Mapping(target = "media", source = "mediaList", qualifiedByName = "mapProductMedia")
    public abstract ProductResponse toResponse(Product product);

    @Mapping(target = "media", source = "mediaList", qualifiedByName = "mapProductMedia")
    public abstract ProductListResponse toListResponse(Product product);

    public abstract List<ProductVariantResponse> toVariantResponseList(List<ProductVariant> variants);

    @Mapping(target = "media", source = "mediaList", qualifiedByName = "mapProductMedia")
    @Mapping(target = "productId", source = "product.id")
    @Mapping(target = "productCode", source = "product.code")
    @Mapping(target = "productName", source = "product.name")
    public abstract ProductVariantResponse toVariantResponse(ProductVariant variant);

    @Named("mapProductMedia")
    protected List<MediaResponse> mapProductMedia(List<ProductMedia> mediaList) {
        if (mediaList == null) {
            return null;
        }
        return mediaList.stream()
                .sorted(
                        Comparator.comparing(
                                ProductMedia::getIsThumbnail,
                                Comparator.reverseOrder()
                        )
                                .thenComparing(ProductMedia::getSortOrder)
                )
                .map(pm -> mediaMapper.toResponse(pm.getMedia()))
                .collect(Collectors.toList());
    }

    @AfterMapping
    protected void handleInactiveRelationships(@MappingTarget ProductResponse response, Product product) {
        if (response.getCategory() != null && product.getCategory() != null) {
            CategoryStatus status = product.getCategory().getStatus();
            if (product.getCategory().getDeletedAt() != null) {
                response.getCategory().setName(product.getCategory().getName() + " (Danh mục đã xóa)");
            } else if (status == CategoryStatus.INACTIVE) {
                response.getCategory().setName(product.getCategory().getName() + " (Danh mục đang ngưng hoạt động)");
            }
        }
        if (response.getBrand() != null && product.getBrand() != null) {
            BrandStatus status = product.getBrand().getStatus();
            if (product.getBrand().getDeletedAt() != null) {
                response.getBrand().setName(product.getBrand().getName() + " (Thương hiệu đã xóa)");
            } else if (status == BrandStatus.INACTIVE) {
                response.getBrand().setName(product.getBrand().getName() + " (Thương hiệu đang ngưng hoạt động)");
            }
        }
        if (response.getUnit() != null && product.getUnit() != null) {
            UnitStatus status = product.getUnit().getStatus();
            if (product.getUnit().getDeletedAt() != null) {
                response.getUnit().setName(product.getUnit().getName() + " (Đơn vị đã xóa)");
            } else if (status == UnitStatus.INACTIVE) {
                response.getUnit().setName(product.getUnit().getName() + " (Đơn vị đang ngưng hoạt động)");
            }
        }
        if (product.getDeletedAt() != null) {
            response.setStatus(ProductStatus.DELETED);
        }

        // Map attributeValues
        if (product.getAttributeValues() != null) {
            List<ProductAttributeValueResponse> avList = product.getAttributeValues().stream()
                    .map(av -> ProductAttributeValueResponse.builder()
                    .id(av.getId())
                    .attributeTypeId(av.getAttributeType() != null ? av.getAttributeType().getId() : null)
                    .attributeTypeName(av.getAttributeType() != null ? av.getAttributeType().getName() : null)
                    .value(av.getValue())
                    .build())
                    .collect(java.util.stream.Collectors.toList());
            response.setAttributeValues(avList);
        }
    }

    @AfterMapping
    protected void handleInactiveRelationshipsForList(@MappingTarget ProductListResponse response, Product product) {
        if (response.getCategory() != null && product.getCategory() != null) {
            CategoryStatus status = product.getCategory().getStatus();
            if (product.getCategory().getDeletedAt() != null) {
                response.getCategory().setName(product.getCategory().getName() + " (Danh mục đã xóa)");
            } else if (status == CategoryStatus.INACTIVE) {
                response.getCategory().setName(product.getCategory().getName() + " (Danh mục đang ngưng hoạt động)");
            }
        }
        if (response.getBrand() != null && product.getBrand() != null) {
            BrandStatus status = product.getBrand().getStatus();
            if (product.getBrand().getDeletedAt() != null) {
                response.getBrand().setName(product.getBrand().getName() + " (Thương hiệu đã xóa)");
            } else if (status == BrandStatus.INACTIVE) {
                response.getBrand().setName(product.getBrand().getName() + " (Thương hiệu đang ngưng hoạt động)");
            }
        }
        if (response.getUnit() != null && product.getUnit() != null) {
            UnitStatus status = product.getUnit().getStatus();
            if (product.getUnit().getDeletedAt() != null) {
                response.getUnit().setName(product.getUnit().getName() + " (Đơn vị đã xóa)");
            } else if (status == UnitStatus.INACTIVE) {
                response.getUnit().setName(product.getUnit().getName() + " (Đơn vị đang ngưng hoạt động)");
            }
        }
        if (product.getDeletedAt() != null) {
            response.setStatus(ProductStatus.DELETED);
        }
    }

    @AfterMapping
    protected void mapVariantAttributeValues(@MappingTarget ProductVariantResponse response, ProductVariant variant) {
        if (variant.getAttributeValues() != null) {
            List<ProductAttributeValueResponse> avList = variant.getAttributeValues().stream()
                    .map(av -> ProductAttributeValueResponse.builder()
                    .id(av.getId())
                    .attributeTypeId(av.getAttributeType() != null ? av.getAttributeType().getId() : null)
                    .attributeTypeName(av.getAttributeType() != null ? av.getAttributeType().getName() : null)
                    .value(av.getValue())
                    .build())
                    .collect(java.util.stream.Collectors.toList());
            response.setAttributeValues(avList);
        }

        if (variant.getProduct() != null && variant.getProduct().getUnit() != null) {
            response.setUnitName(variant.getProduct().getUnit().getName());
        } else {
            response.setUnitName("Cái");
        }

        if (variant.getDeletedAt() != null) {
            response.setStatus(com.crm.retail.modules.catalog.constant.ProductVariantStatus.DELETED);
        }
    }
}
