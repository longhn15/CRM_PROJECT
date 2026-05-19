package com.crm.retail.modules.catalog.mapper;

import com.crm.retail.modules.catalog.constant.CategoryStatus;
import com.crm.retail.modules.catalog.constant.BrandStatus;
import com.crm.retail.modules.catalog.constant.UnitStatus;
import com.crm.retail.modules.catalog.constant.ProductStatus;
import com.crm.retail.modules.catalog.dto.response.ProductResponse;
import com.crm.retail.modules.catalog.entity.Product;
import com.crm.retail.modules.catalog.entity.ProductMedia;
import com.crm.retail.modules.media.dto.response.MediaResponse;
import com.crm.retail.modules.media.mapper.MediaMapper;
import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.Named;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import java.util.stream.Collectors;

@Mapper(componentModel = "spring", uses = {CategoryMapper.class, BrandMapper.class, UnitMapper.class})
public abstract class ProductMapper {

    @Autowired
    protected MediaMapper mediaMapper;

    @Mapping(target = "media", source = "mediaList", qualifiedByName = "mapProductMedia")
    public abstract ProductResponse toResponse(Product product);

    @Named("mapProductMedia")
    protected List<MediaResponse> mapProductMedia(List<ProductMedia> mediaList) {
        if (mediaList == null) return null;
        return mediaList.stream()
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
    }
}
