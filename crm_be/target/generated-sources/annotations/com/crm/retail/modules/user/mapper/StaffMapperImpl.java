package com.crm.retail.modules.user.mapper;

import com.crm.retail.modules.user.dto.request.UpdateStaffRequest;
import com.crm.retail.modules.user.dto.response.StaffResponse;
import com.crm.retail.modules.user.entity.Department;
import com.crm.retail.modules.user.entity.StaffProfile;
import com.crm.retail.modules.user.entity.User;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-05-04T15:56:57+0700",
    comments = "version: 1.5.5.Final, compiler: javac, environment: Java 22.0.2 (Oracle Corporation)"
)
@Component
public class StaffMapperImpl implements StaffMapper {

    @Override
    public StaffResponse toResponse(StaffProfile profile) {
        if ( profile == null ) {
            return null;
        }

        StaffResponse.StaffResponseBuilder staffResponse = StaffResponse.builder();

        staffResponse.userId( profileUserId( profile ) );
        staffResponse.departmentId( profileDepartmentId( profile ) );
        staffResponse.departmentName( profileDepartmentName( profile ) );
        staffResponse.id( profile.getId() );
        staffResponse.employeeCode( profile.getEmployeeCode() );
        staffResponse.fullName( profile.getFullName() );
        staffResponse.phone( profile.getPhone() );
        if ( profile.getStatus() != null ) {
            staffResponse.status( profile.getStatus().name() );
        }
        staffResponse.dob( profile.getDob() );
        staffResponse.address( profile.getAddress() );
        staffResponse.position( profile.getPosition() );
        staffResponse.joiningDate( profile.getJoiningDate() );
        staffResponse.createdAt( profile.getCreatedAt() );

        return staffResponse.build();
    }

    @Override
    public void updateStaff(StaffProfile profile, UpdateStaffRequest request) {
        if ( request == null ) {
            return;
        }

        if ( request.getFullName() != null ) {
            profile.setFullName( request.getFullName() );
        }
        if ( request.getPhone() != null ) {
            profile.setPhone( request.getPhone() );
        }
        if ( request.getStatus() != null ) {
            profile.setStatus( request.getStatus() );
        }
        if ( request.getDob() != null ) {
            profile.setDob( request.getDob() );
        }
        if ( request.getAddress() != null ) {
            profile.setAddress( request.getAddress() );
        }
        if ( request.getPosition() != null ) {
            profile.setPosition( request.getPosition() );
        }
        if ( request.getJoiningDate() != null ) {
            profile.setJoiningDate( request.getJoiningDate() );
        }
    }

    private String profileUserId(StaffProfile staffProfile) {
        if ( staffProfile == null ) {
            return null;
        }
        User user = staffProfile.getUser();
        if ( user == null ) {
            return null;
        }
        String id = user.getId();
        if ( id == null ) {
            return null;
        }
        return id;
    }

    private String profileDepartmentId(StaffProfile staffProfile) {
        if ( staffProfile == null ) {
            return null;
        }
        Department department = staffProfile.getDepartment();
        if ( department == null ) {
            return null;
        }
        String id = department.getId();
        if ( id == null ) {
            return null;
        }
        return id;
    }

    private String profileDepartmentName(StaffProfile staffProfile) {
        if ( staffProfile == null ) {
            return null;
        }
        Department department = staffProfile.getDepartment();
        if ( department == null ) {
            return null;
        }
        String name = department.getName();
        if ( name == null ) {
            return null;
        }
        return name;
    }
}
